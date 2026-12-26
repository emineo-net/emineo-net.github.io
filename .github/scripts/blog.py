"""Writes the blog as finished HTML pages (no Blazor, no JavaScript) and adds them to sitemap.xml.

Source (written by SmartMediaPromo, tab "Blog", or by hand):
  blog/<lang>/<slug>.md     article with front matter: title, description, date (YYYY-MM-DD), optional product and key
                            (articles with the same key are translations of each other)
  blog/faq.json             [{"product", "language", "question", "answer"}, ...]
  blog/images/...           copied as they are

Result: /blog/ (all articles), /blog/<lang>/, /blog/<lang>/feed.xml (RSS), /blog/<lang>/<slug>/ and /blog/<lang>/faq/.
Only the standard library is used. Raw HTML in the Markdown is escaped on purpose.

Usage: python3 blog.py <blog folder> <published wwwroot>     (after static-pages.py, which writes sitemap.xml)
"""
import datetime
import email.utils
import html
import json
import re
import shutil
import sys
from pathlib import Path

SITE = "https://emineo-net.com"
TEXT = {
    "de": {"blog": "Blog", "home": "Startseite", "imprint": "Impressum", "privacy": "Datenschutz", "faq": "Häufige Fragen",
           "empty": "Hier erscheinen bald die ersten Artikel.", "name": "Deutsch"},
    "en": {"blog": "Blog", "home": "Home", "imprint": "Imprint", "privacy": "Privacy", "faq": "Frequently asked questions",
           "empty": "The first articles will appear here soon.", "name": "English"},
}
MAX_FEED = 30
RTL = {"ar", "he", "fa", "ur"}
# Languages with their own address on the main site (AppLocales.SupportedLanguages without English)
SITE_LANGS = {"de": "/de", "it": "/it", "ru": "/ru", "ar": "/ar", "zh": "/zh-hant"}

CSS = """
:root{color-scheme:light dark;--bg:#fff;--fg:#1f2937;--muted:#6b7280;--line:#e5e7eb;--soft:#f3f4f6;--accent:#4f46e5}
@media(prefers-color-scheme:dark){:root{--bg:#111827;--fg:#e5e7eb;--muted:#9ca3af;--line:#374151;--soft:#1f2937;--accent:#a5b4fc}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.65 system-ui,"Segoe UI",sans-serif}
header,main,footer{max-width:760px;margin:0 auto;padding:20px}header{display:flex;gap:20px;border-bottom:1px solid var(--line)}
footer{display:flex;gap:20px;border-top:1px solid var(--line);margin-top:40px;font-size:15px}a{color:var(--accent)}
h1{font-size:2em;line-height:1.2}h2{margin-top:1.8em;line-height:1.3}img{max-width:100%;height:auto;border-radius:8px}
.meta{color:var(--muted)}ul.list{list-style:none;padding:0}ul.list li{margin:0 0 24px}ul.list p{margin:4px 0}
code{background:var(--soft);padding:2px 5px;border-radius:4px}pre{background:var(--soft);padding:14px;overflow:auto;border-radius:8px}pre code{padding:0}
blockquote{margin:0;padding:2px 16px;border-left:4px solid var(--line);color:var(--muted)}
.table{overflow-x:auto}table{border-collapse:collapse}td,th{border:1px solid var(--line);padding:6px 10px;text-align:start;vertical-align:top}
""".strip()


def fail(message: str) -> None:
    sys.exit("::error::" + message)


def t(lang: str, key: str) -> str:
    return TEXT.get(lang, TEXT["en"])[key]


# ---------- Markdown ----------

def safe_url(url: str) -> str:
    return url if re.match(r"(https?://|mailto:|/|#|\.{0,2}/)", url, re.I) or ":" not in url else "#"


def inline(text: str) -> str:
    kept: list[str] = []

    def keep(markup: str) -> str:
        kept.append(markup)
        return f"\x00{len(kept) - 1}\x00"

    text = re.sub(r"`([^`]+)`", lambda m: keep(f"<code>{html.escape(m.group(1))}</code>"), text)
    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", lambda m: keep(
        f'<img src="{html.escape(safe_url(m.group(2).strip()))}" alt="{html.escape(m.group(1))}" loading="lazy">'), text)
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", lambda m: keep(
        f'<a href="{html.escape(safe_url(m.group(2)))}">') + m.group(1) + keep("</a>"), text)
    text = re.sub(r"(?<![\w/\"])https?://[^\s<>)]*[^\s<>).,;:!?]", lambda m: keep(
        f'<a href="{html.escape(m.group(0))}">{html.escape(m.group(0))}</a>'), text)
    text = html.escape(text, quote=False)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*\s][^*]*)\*", r"<em>\1</em>", text)
    # Backwards, because a kept part never contains an earlier marker
    return re.sub(r"\x00(\d+)\x00", lambda m: kept[int(m.group(1))], text)


ITEM = re.compile(r"^(\s*)([-*+]|\d+[.)])\s+(.*)$")


def starts_block(line: str) -> bool:
    s = line.strip()
    return bool(not s or ITEM.match(line) or re.match(r"#{1,6}\s", s) or s[0] in ">|" or s.startswith("```") or re.fullmatch(r"-{3,}|\*{3,}", s))


def read_list(lines: list[str], i: int) -> tuple[str, int]:
    first = ITEM.match(lines[i])
    indent, ordered = len(first.group(1)), first.group(2)[0].isdigit()
    # Steps with an image in between are separate lists: go on counting
    start = f' start="{int(first.group(2)[:-1])}"' if ordered and int(first.group(2)[:-1]) != 1 else ""
    out = []
    while i < len(lines):
        m = ITEM.match(lines[i])
        if not m or len(m.group(1)) < indent or (len(m.group(1)) == indent and m.group(2)[0].isdigit() != ordered):
            break
        if len(m.group(1)) > indent:
            nested, i = read_list(lines, i)
            out[-1] += nested
            continue
        words = [m.group(3)]
        i += 1
        while i < len(lines) and not starts_block(lines[i]):
            words.append(lines[i].strip())
            i += 1
        out.append(inline(" ".join(words)))
        # A blank line between two items does not end the list
        if i + 1 < len(lines) and not lines[i].strip() and ITEM.match(lines[i + 1]):
            i += 1
    tag = "ol" if ordered else "ul"
    return f"<{tag}{start}>" + "".join(f"<li>{x}</li>" for x in out) + f"</{tag}>", i


def markdown(source: str) -> str:
    lines, out, i = source.replace("\r\n", "\n").split("\n"), [], 0
    while i < len(lines):
        line = lines[i].strip()
        if not line:
            i += 1
        elif line.startswith("```"):
            i += 1
            code = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                code.append(lines[i])
                i += 1
            i += 1
            out.append("<pre><code>" + html.escape("\n".join(code)) + "</code></pre>")
        elif m := re.match(r"(#{1,6})\s+(.*)", line):
            # The page title is the only h1
            level = max(2, len(m.group(1)))
            out.append(f"<h{level}>{inline(m.group(2))}</h{level}>")
            i += 1
        elif re.fullmatch(r"-{3,}|\*{3,}", line):
            out.append("<hr>")
            i += 1
        elif line[0] == ">":
            quote = []
            while i < len(lines) and lines[i].strip().startswith(">"):
                quote.append(re.sub(r"^\s*> ?", "", lines[i]))
                i += 1
            out.append("<blockquote>" + markdown("\n".join(quote)) + "</blockquote>")
        elif line[0] == "|":
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                i += 1
            has_head = len(rows) > 1 and all(re.fullmatch(r":?-+:?", c) for c in rows[1])
            body = [r for n, r in enumerate(rows) if not (has_head and n == 1)]
            out.append('<div class="table"><table>' + "".join(
                "<tr>" + "".join(f"<{tag}>{inline(c)}</{tag}>" for c in r) + "</tr>"
                for n, r in enumerate(body) for tag in ["th" if has_head and n == 0 else "td"]) + "</table></div>")
        elif ITEM.match(lines[i]):
            block, i = read_list(lines, i)
            out.append(block)
        else:
            words = [line]
            i += 1
            while i < len(lines) and not starts_block(lines[i]):
                words.append(lines[i].strip())
                i += 1
            out.append(f"<p>{inline(' '.join(words))}</p>")
    return "\n".join(out)


# ---------- Pages ----------

def page(lang: str, path: str, title: str, description: str, body: str, alternates: dict[str, str] | None = None, data: dict | None = None,
         feed: bool = False) -> str:
    e = lambda s: html.escape(s, quote=True)
    url = SITE + path
    prefix = SITE_LANGS.get(lang, "")
    extra = "".join(f'<link rel="alternate" hreflang="{l}" href="{SITE + p}">\n' for l, p in (alternates or {}).items())
    if feed:
        extra += f'<link rel="alternate" type="application/rss+xml" title="Emineo {t(lang, "blog")}" href="/blog/{lang}/feed.xml">\n'
    if data:
        # "<" must not end the script element
        extra += '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace("<", "\\u003c") + "</script>\n"
    return f"""<!DOCTYPE html>
<html lang="{lang}" dir="{"rtl" if lang in RTL else "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} - Emineo</title>
<meta name="description" content="{e(description)}">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/png" href="/icon-192.png">
<meta property="og:type" content="{"article" if data else "website"}">
<meta property="og:site_name" content="Emineo">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(description)}">
<meta property="og:image" content="{SITE}/img/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
{extra}<style>{CSS}</style>
</head>
<body>
<header><a href="{prefix}/"><strong>Emineo</strong></a><a href="/blog/{lang}/">{t(lang, "blog")}</a>
<a href="{prefix}/smartmediaorganizer/">SmartMediaOrganizer</a><a href="{prefix}/letterloom/">LetterLoom</a></header>
<main>
<h1>{html.escape(title)}</h1>
{body}
</main>
<footer><a href="{prefix}/">{t(lang, "home")}</a><a href="{prefix}/legal/imprint/">{t(lang, "imprint")}</a><a href="{prefix}/legal/privacy/">{t(lang, "privacy")}</a></footer>
<script src="/js/visits.js" defer></script>
</body>
</html>
"""


def read_article(file: Path) -> dict:
    lang = file.parent.name
    m = re.match(r"---\n(.*?)\n---\n(.*)", file.read_text(encoding="utf-8-sig").replace("\r\n", "\n"), re.S)
    if not m:
        fail(f"{file}: front matter is missing")
    meta = {k.strip(): v.strip() for k, _, v in (line.partition(":") for line in m.group(1).split("\n")) if k.strip()}
    for key in ("title", "description", "date"):
        if not meta.get(key):
            fail(f"{file}: '{key}' is missing")
    try:
        datetime.date.fromisoformat(meta["date"])
    except ValueError:
        fail(f"{file}: date must be YYYY-MM-DD")
    if not re.fullmatch(r"[a-z0-9-]+", file.stem) or file.stem == "faq":
        fail(f"{file}: file name must be a-z, 0-9 and '-' and not 'faq'")
    return {**meta, "lang": lang, "path": f"/blog/{lang}/{file.stem}/", "body": m.group(2)}


def show_date(lang: str, date: str) -> str:
    return datetime.date.fromisoformat(date).strftime("%d.%m.%Y") if lang == "de" else date


def listing(articles: list[dict]) -> str:
    return '<ul class="list">' + "".join(
        f'<li lang="{a["lang"]}"><a href="{a["path"]}"><strong>{html.escape(a["title"])}</strong></a>'
        f'<p>{html.escape(a["description"])}</p><span class="meta">{show_date(a["lang"], a["date"])}</span></li>' for a in articles) + "</ul>"


def rss(lang: str, articles: list[dict]) -> str:
    def item(a: dict) -> str:
        date = datetime.datetime.combine(datetime.date.fromisoformat(a["date"]), datetime.time(9), datetime.timezone.utc)
        return (f'<item><title>{html.escape(a["title"])}</title><link>{SITE + a["path"]}</link><guid>{SITE + a["path"]}</guid>'
                f'<pubDate>{email.utils.format_datetime(date)}</pubDate><description>{html.escape(a["description"])}</description></item>\n')

    return (f'<?xml version="1.0" encoding="utf-8"?>\n<rss version="2.0"><channel>\n<title>Emineo {t(lang, "blog")}</title>'
            f'<link>{SITE}/blog/{lang}/</link><description>SmartMediaOrganizer, LetterLoom</description><language>{lang}</language>\n'
            + "".join(item(a) for a in articles[:MAX_FEED]) + "</channel></rss>\n")


def main() -> None:
    source, www = Path(sys.argv[1]), Path(sys.argv[2])
    articles = sorted((read_article(f) for f in source.glob("*/*.md")), key=lambda a: a["date"], reverse=True)
    faq_file = source / "faq.json"
    faq = json.loads(faq_file.read_text(encoding="utf-8-sig")) if faq_file.exists() else []
    addresses: list[str] = []

    def write(path: str, content: str) -> None:
        target = www / path.strip("/") / "index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
        addresses.append(path)

    for a in articles:
        same = {b["lang"]: b["path"] for b in articles if b["lang"] == a["lang"] and b is a or a.get("key") and b.get("key") == a["key"]}
        data = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a["title"], "description": a["description"],
                "datePublished": a["date"], "inLanguage": a["lang"], "mainEntityOfPage": SITE + a["path"],
                "author": {"@type": "Organization", "name": "Emineo", "url": SITE + "/"}}
        write(a["path"], page(a["lang"], a["path"], a["title"], a["description"],
                              f'<p class="meta">{show_date(a["lang"], a["date"])}</p>\n' + markdown(a["body"]), same if len(same) > 1 else None, data, feed=True))

    langs = sorted({a["lang"] for a in articles} | {f["language"] for f in faq})
    for lang in langs:
        questions = [f for f in faq if f["language"] == lang]
        own = [a for a in articles if a["lang"] == lang]
        body = listing(own)
        if questions:
            path = f"/blog/{lang}/faq/"
            groups = "".join(f"<h2>{html.escape(p)}</h2>" + "".join(
                f"<h3>{html.escape(q['question'])}</h3>\n{markdown(q['answer'])}" for q in questions if q["product"] == p)
                for p in dict.fromkeys(q["product"] for q in questions))
            write(path, page(lang, path, t(lang, "faq"), f"{t(lang, 'faq')}: SmartMediaOrganizer, LetterLoom", groups))
            body = f'<p><a href="{path}">{t(lang, "faq")}</a></p>' + body
        if own:
            body += f'<p class="meta"><a href="/blog/{lang}/feed.xml">RSS</a></p>'
        write(f"/blog/{lang}/", page(lang, f"/blog/{lang}/", t(lang, "blog"), "SmartMediaOrganizer, LetterLoom", body, feed=bool(own)))
        if own:
            (www / "blog" / lang / "feed.xml").write_text(rss(lang, own), encoding="utf-8")

    if langs:
        links = " · ".join(f'<a href="/blog/{l}/">{TEXT[l]["name"] if l in TEXT else l}</a>' for l in langs)
        body = f"<p>{links}</p>" + listing(articles)
    else:
        body = f'<p>{t("en", "empty")}</p>'
    write("/blog/", page("en", "/blog/", "Blog", "Articles about SmartMediaOrganizer and LetterLoom", body))

    if (source / "images").is_dir():
        shutil.copytree(source / "images", www / "blog" / "images", dirs_exist_ok=True)

    sitemap = www / "sitemap.xml"
    xml = sitemap.read_text(encoding="utf-8")
    if "</urlset>" not in xml:
        fail("sitemap.xml has no </urlset>")
    sitemap.write_text(xml.replace("</urlset>", "".join(f"  <url><loc>{SITE + p}</loc></url>\n" for p in addresses) + "</urlset>"), encoding="utf-8")
    print(f"blog: {len(articles)} articles, {len(faq)} questions, {len(addresses)} addresses")


if __name__ == "__main__":
    main()
