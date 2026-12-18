"""Writes a real page for every Blazor route and every website language, plus sitemap.xml and robots.txt.

Why: GitHub Pages only serves files. Without this, every sub-page comes from 404.html with the HTTP status 404, and
the language is only chosen in the browser, so search engines index nothing but the English start page.

Result (published wwwroot):
  index.html, letterloom/index.html, ...        English, at the root
  de/index.html, de/letterloom/index.html, ...  one folder per language from AppLocales.SupportedLanguages
Every page gets its own canonical address, hreflang links to all languages, <html lang/dir> and translated title and
description from the resx files. The pages themselves stay the Blazor app: the script at the top of index.html takes
the language from the address and removes the prefix before Blazor starts.

Usage: python3 static-pages.py <published wwwroot> <Components folder> <RclShared/Localization folder>
"""
import base64
import hashlib
import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

SITE = "https://emineo-net.github.io"
DEFAULT = "en"
RTL = {"ar", "he", "fa", "ur"}
# og:locale needs language_TERRITORY; everything else falls back to the language code.
OG_LOCALES = {"en": "en_US", "de": "de_DE", "it": "it_IT", "fr": "fr_FR", "es": "es_ES", "ru": "ru_RU",
              "ar": "ar_AR", "zh-Hant": "zh_TW", "pt": "pt_PT", "nl": "nl_NL", "pl": "pl_PL", "ja": "ja_JP"}

# Title (format, resx key) and description (resx key) per page; the keys are the English texts of the pages.
HOME = ("NetAi - {}", "Practical AI tools for Windows and .NET",
        "Desktop apps for everyday tasks and open-source tools for .NET developers. Local AI where possible, "
        "your own API where you prefer - and fair prices without subscriptions.")
PAGES = {
    "/": HOME,
    "/smartmediaorganizer": ("SmartMediaOrganizer - {}", "find any photo or video",
                             "Find any photo or video by who is in it, when and where it was taken, and what it shows."),
    "/letterloom": ("LetterLoom - {}", "cover letters that really fit",
                    "LetterLoom analyzes the job ad, compares it with your CV, and creates an individual, professional "
                    "cover letter - locally on your PC or via your own API."),
}
# Pages reached only after a purchase or from the apps: served, but kept out of search results and the sitemap.
NOINDEX = ("/activate", "/purchase")


def languages(localization: Path) -> list[str]:
    source = (localization / "AppLocales.cs").read_text(encoding="utf-8-sig")
    block = re.search(r"SupportedLanguages\s*\{\s*get;\s*\}\s*=\s*\[(.*?)\]", source, re.S)
    if not block:
        sys.exit("::error::AppLocales.SupportedLanguages not found")
    codes = re.findall(r'"([^"]+)"', block.group(1))
    return [DEFAULT] + [c for c in codes if c != DEFAULT]


def routes(components: Path) -> list[str]:
    found = set()
    for razor in components.rglob("*.razor"):
        found.update(re.findall(r'@page\s+"(/[^"]*)"', razor.read_text(encoding="utf-8-sig")))
    # Routes with parameters cannot be files; /not-found stays a real 404.
    result = sorted(r for r in found if "{" not in r and r != "/not-found")
    if "/" not in result or len(result) < 2:
        sys.exit("::error::No @page routes found in " + str(components))
    bad = [r for r in result if re.fullmatch(r"/[a-zA-Z]{2}(-[a-zA-Z]{4})?(/.*)?", r)]
    if bad:
        sys.exit("::error::Routes must not start with a two-letter segment (read as a language): " + ", ".join(bad))
    return result


def texts(localization: Path, lang: str) -> dict[str, str]:
    name = "Resources.resx" if lang == DEFAULT else f"Resources.{lang}.resx"
    file = localization / name
    if not file.exists():
        return {}
    return {d.get("name"): (d.findtext("value") or "") for d in ET.parse(file).getroot().iter("data")}


def address(lang: str, route: str) -> str:
    prefix = "" if lang == DEFAULT else "/" + lang.lower()
    return prefix + ("/" if route == "/" else route + "/")


def set_attr(page: str, pattern: str, value: str) -> str:
    """Replaces the attribute value captured by the second group of pattern."""
    new, count = re.subn(pattern, lambda m: m.group(1) + html.escape(value, quote=True), page, count=1)
    if count != 1:
        sys.exit("::error::Tag not found in index.html: " + pattern)
    return new


def update_service_worker_hash(www: Path) -> None:
    """The PWA service worker loads index.html with the hash from service-worker-assets.js (subresource integrity).
    index.html was rewritten above, so its entry must get the new hash, or installing the offline cache fails."""
    manifest = www / "service-worker-assets.js"
    if not manifest.exists():
        return
    source = manifest.read_text(encoding="utf-8")
    start = source.index("{")
    data = json.loads(source[start:source.rindex("}") + 1])
    digest = "sha256-" + base64.b64encode(hashlib.sha256((www / "index.html").read_bytes()).digest()).decode()
    entries = [a for a in data["assets"] if a["url"] == "index.html"]
    for asset in entries:
        asset["hash"] = digest
    manifest.write_text(source[:start] + json.dumps(data, indent=2) + ";\n", encoding="utf-8")
    print(f"service-worker-assets.js: index.html {'updated' if entries else 'not listed'}")


def main() -> None:
    www, components, localization = (Path(a) for a in sys.argv[1:4])
    template = (www / "index.html").read_text(encoding="utf-8")
    langs, all_routes = languages(localization), routes(components)
    resx = {lang: texts(localization, lang) for lang in langs}
    sitemap = []

    for lang in langs:
        t = lambda key: resx[lang].get(key) or key
        for route in all_routes:
            title_format, title_key, description_key = PAGES.get(route, HOME)
            title, description = title_format.format(t(title_key)), t(description_key)
            url = SITE + address(lang, route)
            page = template
            page = re.sub(r'<html lang="[^"]*"[^>]*>',
                          f'<html lang="{lang}" dir="{"rtl" if lang.split("-")[0] in RTL else "ltr"}">', page, count=1)
            page = re.sub(r"<title>[^<]*</title>", lambda _: f"<title>{html.escape(title)}</title>", page, count=1)
            page = set_attr(page, r'(<meta name="description" content=")[^"]*', description)
            page = set_attr(page, r'(<meta property="og:title" content=")[^"]*', title)
            page = set_attr(page, r'(<meta property="og:description" content=")[^"]*', description)
            page = set_attr(page, r'(<meta name="twitter:title" content=")[^"]*', title)
            page = set_attr(page, r'(<meta name="twitter:description" content=")[^"]*', description)
            page = set_attr(page, r'(<meta property="og:url" content=")[^"]*', url)
            page = set_attr(page, r'(<meta property="og:locale" content=")[^"]*', OG_LOCALES.get(lang, lang.replace("-", "_")))
            page = set_attr(page, r'(<link rel="canonical" href=")[^"]*', url)
            extra = [f'<link rel="alternate" hreflang="{l}" href="{SITE + address(l, route)}"/>' for l in langs]
            extra.append(f'<link rel="alternate" hreflang="x-default" href="{SITE + address(DEFAULT, route)}"/>')
            if route.startswith(NOINDEX):
                extra.append('<meta name="robots" content="noindex"/>')
            page = re.sub(r'(<link rel="canonical" href="[^"]*"/>)',
                          lambda m: m.group(1) + "".join("\n    " + e for e in extra), page, count=1)

            target = www / address(lang, route).strip("/") / "index.html" if address(lang, route) != "/" else www / "index.html"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(page, encoding="utf-8")
            if not route.startswith(NOINDEX):
                sitemap.append((route, lang, url))
        print(f"{lang}: {len(all_routes)} pages")

    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for route, lang, url in sitemap:
        lines.append(f"  <url><loc>{url}</loc>")
        lines += [f'    <xhtml:link rel="alternate" hreflang="{l}" href="{SITE + address(l, route)}"/>' for l in langs]
        lines.append(f'    <xhtml:link rel="alternate" hreflang="x-default" href="{SITE + address(DEFAULT, route)}"/>')
        lines.append("  </url>")
    lines.append("</urlset>")
    (www / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    update_service_worker_hash(www)
    (www / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
    print(f"sitemap.xml: {len(sitemap)} addresses")


if __name__ == "__main__":
    main()
