"""Writes a real page for every Blazor route and every website language, plus sitemap.xml and robots.txt.

Why: GitHub Pages only serves files. Without this, every sub-page comes from 404.html with the HTTP status 404, and
the language is only chosen in the browser, so search engines index nothing but the English start page.

Result (published wwwroot):
  index.html, letterloom/index.html, ...        English, at the root
  de/index.html, de/letterloom/index.html, ...  one folder per language from AppLocales.SupportedLanguages
Every page gets its own canonical address, hreflang links to all languages, <html lang/dir>, the title of its
<PageTitle> and the description from DESCRIPTIONS, both translated with the resx files. The pages themselves stay the
Blazor app: the script at the top of index.html takes the language from the address and keeps it there; just before
.NET starts, <base> becomes /de/, so Blazor routes and links stay in that language. prerender.py then puts the rendered
content of each page into its file.

Usage: python3 static-pages.py <published wwwroot> <Components folder> <RclShared/Localization folder>
"""
import html
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

SITE = "https://emineo-net.com"
DEFAULT = "en"
RTL = {"ar", "he", "fa", "ur"}
# og:locale needs language_TERRITORY (the main country of the language; ar_AR is Facebook's own code for Arabic).
# A language missing here gets a warning and falls back to the language code. Keep in step with AppLocales.
OG_LOCALES = {
    "en": "en_US", "de": "de_DE", "it": "it_IT", "ru": "ru_RU", "ar": "ar_AR", "fr": "fr_FR",
    # Europe
    "bg": "bg_BG", "bs": "bs_BA", "ca": "ca_ES", "cs": "cs_CZ", "da": "da_DK", "el": "el_GR", "es": "es_ES",
    "et": "et_EE", "eu": "eu_ES", "fi": "fi_FI", "ga": "ga_IE", "gl": "gl_ES", "hr": "hr_HR", "hu": "hu_HU",
    "is": "is_IS", "lb": "lb_LU", "lt": "lt_LT", "lv": "lv_LV", "mk": "mk_MK", "mt": "mt_MT", "nb": "nb_NO",
    "nl": "nl_NL", "pl": "pl_PL", "pt": "pt_PT", "pt-BR": "pt_BR", "ro": "ro_RO", "si": "si_LK", "sk": "sk_SK",
    "sl": "sl_SI", "sq": "sq_AL", "sr": "sr_RS", "sv": "sv_SE",
    # Eurasia / Middle East / Africa
    "af": "af_ZA", "am": "am_ET", "az": "az_AZ", "be": "be_BY", "fa": "fa_IR", "he": "he_IL", "hy": "hy_AM",
    "ka": "ka_GE", "kk": "kk_KZ", "mn": "mn_MN", "sw": "sw_KE", "tr": "tr_TR", "uk": "uk_UA", "uz": "uz_UZ",
    # Asia
    "bn": "bn_IN", "gu": "gu_IN", "hi": "hi_IN", "id": "id_ID", "ja": "ja_JP", "km": "km_KH", "kn": "kn_IN",
    "ko": "ko_KR", "lo": "lo_LA", "ml": "ml_IN", "mr": "mr_IN", "ms": "ms_MY", "my": "my_MM", "ne": "ne_NP",
    "pa": "pa_IN", "ta": "ta_IN", "te": "te_IN", "th": "th_TH", "tl": "tl_PH", "ur": "ur_PK", "vi": "vi_VN",
    "zh": "zh_CN", "zh-Hant": "zh_TW",
}

# A language prefix in an address: two letters with an optional region (pt-br) or script (zh-hant).
# Same pattern as the script at the top of index.html and in js/visits.js.
LANG_PREFIX = r"[a-zA-Z]{2}(?:-[a-zA-Z]{2}|-[a-zA-Z]{4})?"

# The title comes from the page's <PageTitle> in its .razor file. The description is set here, as resx keys (the
# English texts, joined with a space) - preferably sentences that are visible on the page and already translated.
# Texts without a resx entry stay as they are (the legal pages are English only).
HOME_DESCRIPTION = ("Desktop apps for everyday tasks and open-source tools for .NET developers. Local AI where "
                    "possible, your own API where you prefer - and fair prices without subscriptions.",)
DESCRIPTIONS = {
    "/": HOME_DESCRIPTION,
    "/medialoom": ("Find any photo or video by who is in it, when and where it was taken, and what it shows.",),
    "/medialoom/pricing": ("One-time EUR 39. No subscription.",
                                     "Unlock MediaLoom forever - including all updates within version 1.x."),
    "/letterloom": ("LetterLoom analyzes the job ad, compares it with your CV, and creates an individual, professional "
                    "cover letter - locally on your PC or via your own API.",),
    "/letterloom/about": ("LetterLoom is a Windows application that creates cover letters that really match the job ad - "
                          "without cliches, without copy-paste, without monthly costs.",),
    "/letterloom/pricing": ("One-time EUR 39. No subscription.",
                            "Unlock LetterLoom forever - including all updates within version 1.x."),
    "/pricing": ("One-time purchases, no subscriptions. Every app can be tried for free first.",),
    "/contact": ("Questions, feedback, or a problem? Write to us - we usually respond within 1-2 business days.",),
    "/opensource": ("Build tools under the MIT license. Free to use, free to change, available on NuGet and GitHub.",),
    "/opensource/resx-translator": ("An MSBuild task that creates missing language files and translates only the gaps "
                                    "with any OpenAI-compatible LLM - placeholders stay intact, existing translations "
                                    "are never touched.",),
    "/opensource/test-generator": ("Analyses your code with the C# compiler, gives the model a fixed test skeleton and "
                                   "keeps only tests that build - from your build (NuGet) or from the netai command line.",),
    "/legal/imprint": ("Imprint of Emineo, Stephan Emmermann, Wittenberge, Germany: contact details and legal information.",),
    "/legal/privacy": ("How Emineo handles personal data on this website and in LetterLoom and MediaLoom.",),
    "/legal/terms": ("Terms and conditions for the desktop applications LetterLoom and MediaLoom by Emineo.",),
    "/legal/withdrawal": ("Refund policy with a 14-day money-back guarantee, and the right of withdrawal for purchases of "
                          "LetterLoom and MediaLoom.",),
}
# Pages whose content exists only in English: every language version names the English page as canonical and gets no
# hreflang links, so search engines do not see the same text as many duplicate pages.
ENGLISH_ONLY = ("/legal/",)
# Pages from RclShared that the site shows (App.razor routes the whole assembly; the auth and user pages are not used).
SHARED_PAGES = ("Components/Contact/Contact.razor",)
# Pages reached only after a purchase, from a Paddle payment link (/pay) or from the apps: served, but kept out of search
# results and the sitemap.
# /purchase/... and every activation guide (/activate, /letterloom/activate, /medialoom/activate).
def noindex(route: str) -> bool:
    return route.startswith("/purchase") or route == "/pay" or route.rsplit("/", 1)[-1] == "activate"


def languages(localization: Path) -> list[str]:
    source = (localization / "AppLocales.cs").read_text(encoding="utf-8-sig")
    block = re.search(r"SupportedLanguages\s*\{\s*get;\s*\}\s*=\s*\[(.*?)\]", source, re.S)
    if not block:
        sys.exit("::error::AppLocales.SupportedLanguages not found")
    codes = re.findall(r'"([^"]+)"', block.group(1))
    return [DEFAULT] + [c for c in codes if c != DEFAULT]


def routes(components: Path, shared: Path) -> dict[str, str]:
    """Every route with the source of its .razor file."""
    found = {}
    for razor in [*components.rglob("*.razor"), *(shared / page for page in SHARED_PAGES)]:
        source = razor.read_text(encoding="utf-8-sig")
        for route in re.findall(r'@page\s+"(/[^"]*)"', source):
            found[route] = source
    # Routes with parameters cannot be files; /not-found stays a real 404.
    result = {r: found[r] for r in sorted(found) if "{" not in r and r != "/not-found"}
    if "/" not in result or len(result) < 2:
        sys.exit("::error::No @page routes found in " + str(components))
    bad = [r for r in result if re.fullmatch("/" + LANG_PREFIX + "(/.*)?", r)]
    if bad:
        sys.exit("::error::Routes must not start with a two-letter segment (read as a language): " + ", ".join(bad))
    return result


def page_title(source: str, t) -> str | None:
    """The text of the first <PageTitle>, with @Loc["..."] translated; None if it contains other Razor code."""
    match = re.search(r"<PageTitle>(.*?)</PageTitle>", source, re.S)
    if not match:
        return None
    title = re.sub(r'@Loc\["((?:[^"\\]|\\.)*)"\]', lambda m: t(m.group(1).replace('\\"', '"')), match.group(1))
    title = " ".join(html.unescape(title).split())
    return None if "@" in title or not title else title


def english_only(route: str) -> bool:
    return route.startswith(ENGLISH_ONLY)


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


def main() -> None:
    www, components, localization = (Path(a) for a in sys.argv[1:4])
    template = (www / "index.html").read_text(encoding="utf-8")
    langs, all_routes = languages(localization), routes(components, localization.parent)
    resx = {lang: texts(localization, lang) for lang in langs}
    sitemap = []

    no_og = [lang for lang in langs if lang not in OG_LOCALES]
    if no_og:
        print("::warning::No og:locale in static-pages.py for " + ", ".join(no_og) + " - the language code is used")

    missing = [r for r in all_routes if r not in DESCRIPTIONS and not noindex(r)]
    if missing:
        print("::warning::No description in static-pages.py for " + ", ".join(missing) + " - the start page's is used")

    for lang in langs:
        t = lambda key: resx[lang].get(key) or key
        home_title = page_title(all_routes["/"], t)
        for route, source in all_routes.items():
            title = page_title(source, t) or home_title
            description = " ".join(t(key) for key in DESCRIPTIONS.get(route, HOME_DESCRIPTION))
            url = SITE + address(lang, route)
            canonical = SITE + address(DEFAULT, route) if english_only(route) else url
            page = template
            page = re.sub(r'<html lang="[^"]*"[^>]*>',
                          f'<html lang="{lang}" dir="{"rtl" if lang.split("-")[0] in RTL else "ltr"}">', page, count=1)
            page = re.sub(r"<title>[^<]*</title>", lambda _: f"<title>{html.escape(title)}</title>", page, count=1)
            page = set_attr(page, r'(<meta name="description" content=")[^"]*', description)
            page = set_attr(page, r'(<meta property="og:title" content=")[^"]*', title)
            page = set_attr(page, r'(<meta property="og:description" content=")[^"]*', description)
            page = set_attr(page, r'(<meta name="twitter:title" content=")[^"]*', title)
            page = set_attr(page, r'(<meta name="twitter:description" content=")[^"]*', description)
            page = set_attr(page, r'(<meta property="og:url" content=")[^"]*', canonical)
            page = set_attr(page, r'(<meta property="og:locale" content=")[^"]*', OG_LOCALES.get(lang, lang.replace("-", "_")))
            page = set_attr(page, r'(<link rel="canonical" href=")[^"]*', canonical)
            extra = []
            if not english_only(route):
                extra = [f'<link rel="alternate" hreflang="{l}" href="{SITE + address(l, route)}"/>' for l in langs]
                extra.append(f'<link rel="alternate" hreflang="x-default" href="{SITE + address(DEFAULT, route)}"/>')
            if noindex(route):
                extra.append('<meta name="robots" content="noindex"/>')
            page = re.sub(r'(<link rel="canonical" href="[^"]*"/>)',
                          lambda m: m.group(1) + "".join("\n    " + e for e in extra), page, count=1)

            target = www / address(lang, route).strip("/") / "index.html" if address(lang, route) != "/" else www / "index.html"
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(page, encoding="utf-8")
            if not noindex(route) and url == canonical:
                sitemap.append((route, lang, url))
        print(f"{lang}: {len(all_routes)} pages")

    # Only the addresses: the language versions are named once per page by the hreflang links in its <head>. Repeating
    # them here for every address made the file grow with the square of the number of languages (6 MB at 75 languages).
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    lines += [f"  <url><loc>{url}</loc></url>" for _, _, url in sitemap]
    lines.append("</urlset>")
    (www / "sitemap.xml").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (www / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
    print(f"sitemap.xml: {len(sitemap)} addresses")


if __name__ == "__main__":
    main()
