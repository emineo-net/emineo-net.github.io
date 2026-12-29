"""Puts the rendered content of every page into its index.html, so search engines, AI crawlers and link previews see
the text without running Blazor, and visitors see the page at once instead of the loading spinner.

How: serves the published wwwroot on localhost, opens every page written by static-pages.py in headless Chromium,
waits until Blazor has rendered it and copies the content of <div id="app"> into the file. When Blazor starts in the
visitor's browser, it replaces this content with its own rendering, so the app works as before.

Links to other pages are rewritten to the language of the page (/de/letterloom/ instead of letterloom), so the
content before Blazor starts and for crawlers stays in one language. Requests to other hosts are blocked.
A page that fails keeps its loading spinner; the script then prints a warning and still ends with exit code 0.

Needs: pip install playwright && python -m playwright install --with-deps chromium
Usage: python3 prerender.py <published wwwroot>     (after static-pages.py, before blog.py)
"""
import asyncio
import functools
import http.server
import re
import sys
import threading
import time
from pathlib import Path

from playwright.async_api import async_playwright

WORKERS = 6
TIMEOUT_MS = 30_000
# Pages whose content depends on the address (?product=...) or on what happened before: keep the spinner.
SKIP = ("purchase/", "pay/")
# Same pattern as LANG_PREFIX in static-pages.py, as the first folder of a page.
LANG_FOLDER = re.compile(r"[a-z]{2}(?:-[a-z]{2}|-[a-z]{4})?")
APP_START = '<div id="app">'
APP_END = '<div id="blazor-error-ui"'


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      ".wasm": "application/wasm", ".js": "text/javascript", ".mjs": "text/javascript",
                      ".json": "application/json", ".dat": "application/octet-stream", ".webp": "image/webp"}

    def log_message(self, *args) -> None:
        pass


def pages(www: Path) -> list[tuple[str, str, str, Path]]:
    """(address, language, route, file) for every page written by static-pages.py."""
    result = []
    for file in sorted(www.rglob("index.html")):
        parts = file.relative_to(www).parts[:-1]
        if parts and parts[0] == "blog":
            continue
        if parts and LANG_FOLDER.fullmatch(parts[0]):
            lang, route_parts = parts[0], parts[1:]
        else:
            lang, route_parts = "en", parts
        route = "/" + "/".join(route_parts)
        if any((route.strip("/") + "/").startswith(s) for s in SKIP):
            continue
        address = "/" + "/".join(parts) + ("/" if parts else "")
        result.append((address, lang, route, file))
    return result


def rewrite_links(content: str, lang: str, routes: set[str]) -> str:
    """Links to known routes (relative to <base href="/">) point to the page in the same language."""
    prefix = "" if lang == "en" else "/" + lang

    def replace(match: re.Match) -> str:
        href = match.group(2)
        path, sep, rest = re.match(r"([^?#]*)([?#]?)(.*)", href).groups()
        route = "/" + path.strip("/")
        if re.match(r"[a-z][a-z0-9+.-]*:|//", href, re.I) or route not in routes or (path == "" and sep):
            return match.group(0)
        target = prefix + (route if route == "/" else route + "/")
        return match.group(1) + target + sep + rest + '"'

    return re.sub(r'(<a\b[^>]*?\shref=")([^"]*)"', replace, content)


async def render(context, base: str, address: str, lang: str) -> str:
    page = await context.new_page()
    try:
        await page.goto(base + address, wait_until="load", timeout=TIMEOUT_MS)
        await page.wait_for_selector("#app .web-shell", timeout=TIMEOUT_MS)
        try:
            # Pages that load data (downloads.json ...) render a second time; short pauses are enough locally.
            await page.wait_for_load_state("networkidle", timeout=5_000)
        except Exception:
            pass
        state = await page.evaluate("""() => ({
            html: document.getElementById('app').innerHTML,
            lang: document.documentElement.lang,
            notFound: !!document.querySelector('#app [data-not-found]'),
            error: getComputedStyle(document.getElementById('blazor-error-ui')).display !== 'none'
        })""")
        if state["error"]:
            raise RuntimeError("Blazor shows its error bar")
        if state["notFound"]:
            raise RuntimeError("Blazor does not know this address")
        if not state["lang"].lower().startswith(lang.lower()):
            raise RuntimeError(f"rendered in '{state['lang']}' instead of '{lang}'")
        return state["html"]
    finally:
        await page.close()


def write(file: Path, content: str) -> None:
    text = file.read_text(encoding="utf-8")
    start, end = text.find(APP_START), text.find(APP_END)
    if start < 0 or end < start:
        raise RuntimeError('<div id="app"> not found')
    content = content.replace("<!--!-->", "")
    file.write_text(text[:start] + APP_START + "\n" + content + "\n</div>\n\n" + text[end:], encoding="utf-8")


async def run(www: Path) -> int:
    todo = pages(www)
    routes = {route for _, _, route, _ in todo}
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(www)))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{server.server_address[1]}"
    failed, done, started = [], 0, time.monotonic()

    async with async_playwright() as p:
        # Only localhost resolves: nothing leaves the machine (visitor counter, fonts, checkout ...).
        browser = await p.chromium.launch(args=["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"])
        # One context for all pages: the Blazor files are loaded once and then come from the cache.
        # Locale en-US: pages without language prefix are the English ones.
        context = await browser.new_context(locale="en-US", color_scheme="light", service_workers="block",
                                            viewport={"width": 1280, "height": 900})
        queue: asyncio.Queue = asyncio.Queue()
        for item in todo:
            queue.put_nowait(item)

        async def worker() -> None:
            nonlocal done
            while not queue.empty():
                address, lang, route, file = queue.get_nowait()
                try:
                    write(file, rewrite_links(await render(context, base, address, lang), lang, routes))
                except Exception as error:
                    failed.append(f"{address}: {str(error).splitlines()[0]}")
                done += 1
                if done % 100 == 0:
                    print(f"{done}/{len(todo)} pages, {time.monotonic() - started:.0f} s", flush=True)

        await asyncio.gather(*(worker() for _ in range(WORKERS)))
        await browser.close()
    server.shutdown()

    print(f"Prerendered {len(todo) - len(failed)} of {len(todo)} pages in {time.monotonic() - started:.0f} s")
    if failed:
        print(f"::warning::{len(failed)} pages kept the loading spinner: " + "; ".join(failed[:15]))
    return 1 if todo and len(failed) == len(todo) else 0


if __name__ == "__main__":
    sys.exit(asyncio.run(run(Path(sys.argv[1]))))
