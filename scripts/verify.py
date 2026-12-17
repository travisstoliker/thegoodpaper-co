#!/usr/bin/env python3
"""Check The Good Paper before a commit.

Fails if the working tree contains an em dash (U+2014) or an en dash (U+2013),
if the feed is not valid XML, if og-image.png is not 1200 by 630, if required
markup is missing, if an internal link does not resolve from the repo root,
or if a published story breaks an editorial rule the script can check.
"""

import os
import re
import sys
import threading
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SKIP_DIRS = {".git", "__pycache__"}
BANNED = {
    "\u2014": "em dash U+2014",
    "\u2013": "en dash U+2013",
}
VOID = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "source", "track", "wbr",
}
FORM_PAGES = [
    ROOT / "index.html",
    ROOT / "archive" / "index.html",
    ROOT / "issues" / "2026-12-16" / "index.html",
]
STORY_PAGES = [
    ROOT / "index.html",
    ROOT / "issues" / "2026-12-16" / "index.html",
]
REQUIRED_FILES = [
    "index.html",
    "archive/index.html",
    "issues/2026-12-16/index.html",
    "feed.xml",
    "llms.txt",
    "og-image.png",
    "favicon.svg",
    "css/styles.css",
    "js/subscribe.js",
    "schema.sql",
    "functions/api/subscribe.js",
    "functions/api/unsubscribe.js",
    "functions/_lib/latest-issue.js",
    "functions/_lib/subscribers.js",
    "404.html",
    "README.md",
    "_headers",
]
HEADLINES = [
    "For the first time in nine years, a paralyzed man fed himself at Thanksgiving using a robotic arm controlled by a computer chip implanted in his brain",
    "Driverless taxis with no safety monitor aboard have passed 15 million estimated driverless miles, caused zero injuries across their first 3.1 million measured miles, and run in 8 U.S. cities",
    "A once-a-day pill already approved to help adults with obesity lose weight is now approved and on sale for type 2 diabetes, and in all five trials adults taking it had a meaningful drop in average blood sugar",
    "A computer assembled in Houston is now shipping, the first time that model has been assembled in the United States, and the new factory doubles the Houston site's footprint while Houston operations will create thousands of jobs",
    "Adults whose multiple myeloma has come back or has not responded to treatment can now receive a drug after as few as 1 earlier treatment, instead of at least 4, and at 18 months an estimated 69.8% had not seen their cancer worsen, versus 26.9% on the comparison treatments",
    "The first approved blood test for adults 50 and older screens for many types of cancer at once, including pancreatic, ovarian, and liver cancer, which currently have no routine screening test",
    "The first commercial patients in the U.S. were treated by breaking up their kidney stones from outside the body, with no incision and no sedation or general anesthesia, while they stayed fully awake",
    "For the first time, people with severe Sjogren's disease have an approved shot under the skin once every 4 weeks that lowers the immune cells that attack the body's own tissues, and in two large trials patients saw meaningful drops in disease activity across joints, lungs, kidneys, and nervous system",
]
META_BITS = [
    'rel="canonical"',
    'rel="alternate" type="application/rss+xml" title="The Good Paper" href="/feed.xml"',
    'property="og:type"',
    'property="og:title"',
    'property="og:description"',
    'property="og:url"',
    'property="og:image"',
    'property="og:site_name"',
    'name="twitter:card" content="summary_large_image"',
    'name="twitter:title"',
    'name="twitter:description"',
    'name="twitter:image"',
    'href="/css/styles.css?v=20261216b"',
    'href="/favicon.svg"',
    'data-cf-beacon=\'{"token": "d9203c93f426418db28813c26ec8bc3a"}\'',
    "https://thegoodpaper.co/og-image.png",
]
HREF_RE = re.compile(r"""(?:href|src)\s*=\s*["']([^"']+)["']""", re.I)
ID_RE = re.compile(r"""\sid\s*=\s*["']([^"']+)["']""", re.I)


class Balancer(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []
        self.errors = []

    def handle_starttag(self, tag, attrs):
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if not self.stack:
            self.errors.append(f"unexpected </{tag}>")
            return
        if self.stack[-1] != tag:
            self.errors.append(
                f"</{tag}> closed <{self.stack[-1]}> (open: {self.stack})"
            )
            return
        self.stack.pop()

    def close(self):
        super().close()
        if self.stack:
            self.errors.append("unclosed tags: " + ", ".join(self.stack))


def rel(path):
    return str(path.relative_to(ROOT))


def fail(errors, message):
    errors.append(message)


def check_dashes(errors):
    hits = 0
    for path in ROOT.rglob("*"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not path.is_file():
            continue
        data = path.read_bytes()
        for char, name in BANNED.items():
            if char.encode("utf-8") in data:
                fail(errors, f"{rel(path)}: contains {name}")
                hits += 1
    return hits


def check_required_files(errors):
    for name in REQUIRED_FILES:
        if not (ROOT / name).is_file():
            fail(errors, f"missing {name}")


def check_html(errors):
    html_files = [
        path for path in ROOT.rglob("*.html")
        if not any(part in SKIP_DIRS for part in path.parts)
    ]
    if not html_files:
        fail(errors, "no HTML files")
        return
    for path in html_files:
        text = path.read_text(encoding="utf-8")
        for bit in META_BITS:
            if bit not in text:
                fail(errors, f"{rel(path)}: missing {bit}")
        parser = Balancer()
        parser.feed(text)
        parser.close()
        for error in parser.errors:
            fail(errors, f"{rel(path)}: {error}")
        lowered = text.lower()
        if path in STORY_PAGES:
            for word in ("nonprofit", "charity", "donation"):
                if word in lowered:
                    fail(errors, f"{rel(path)}: story page contains {word}")


def check_form(errors):
    for path in FORM_PAGES:
        text = path.read_text(encoding="utf-8")
        needed = [
            'action="/api/subscribe"',
            'method="post"',
            'type="email"',
            'name="email"',
            "required",
            "Subscribe free",
            "One email each week, with the paper. It is free.",
            'src="/js/subscribe.js"',
            'id="signup-status"',
            'name="website"',
            'aria-hidden="true"',
            'tabindex="-1"',
            'autocomplete="off"',
            'class="signup-trap"',
        ]
        for bit in needed:
            if bit not in text:
                fail(errors, f"{rel(path)}: signup form missing {bit}")
        lowered = text.lower()
        if ("button" + "down") in lowered or ("embed-" + "subscribe") in lowered:
            fail(errors, f"{rel(path)}: signup page names the mail vendor or the old embed URL")


def squash(text):
    return " ".join(text.split())


def check_subscribe(errors):
    path = ROOT / "functions" / "api" / "subscribe.js"
    if not path.is_file():
        fail(errors, "missing functions/api/subscribe.js")
        return
    text = path.read_text(encoding="utf-8")
    needed = [
        "export async function onRequestPost",
        "context.env.DB",
        "context.env.RESEND_API_KEY",
        "context.env.FROM_EMAIL",
        "The Good Paper <hello@thegoodpaper.co>",
        "https://api.resend.com/emails",
        "Authorization: `Bearer ${apiKey}`",
        "crypto.randomUUID()",
        "alreadySubscribed",
        "You are already on the list for The Good Paper.",
        "You are in. Issue No. 1 is on its way to your inbox now.",
        "List-Unsubscribe",
        "List-Unsubscribe-Post",
        "unsubscribeUrlFor",
        "subscribed",
        "303",
        "ensureSubscribers",
        "ensureSignupRateLimits",
        "CF-Connecting-IP",
        "signup_rate_limits",
        "website",
        "429",
        "Too many tries from this connection. Please try again in a little while.",
    ]
    for bit in needed:
        if bit not in text:
            fail(errors, f"functions/api/subscribe.js: missing {bit}")
    script = ROOT / "js" / "subscribe.js"
    if not script.is_file():
        fail(errors, "missing js/subscribe.js")
        return
    client = script.read_text(encoding="utf-8")
    for bit in (
        'fetch("/api/subscribe"',
        '"Content-Type": "application/json"',
        '"Accept": "application/json"',
        "JSON.stringify({ email: email, website: website })",
        "input[name='website']",
        "subscribed",
        "You are in. Issue No. 1 is on its way to your inbox now.",
        "You are already on the list for The Good Paper.",
    ):
        if bit not in client:
            fail(errors, f"js/subscribe.js: missing {bit}")
    schema = (ROOT / "schema.sql").read_text(encoding="utf-8")
    shared = (ROOT / "functions" / "_lib" / "subscribers.js").read_text(encoding="utf-8")
    create = (
        "CREATE TABLE IF NOT EXISTS subscribers ("
        " id INTEGER PRIMARY KEY AUTOINCREMENT,"
        " email TEXT NOT NULL UNIQUE COLLATE NOCASE,"
        " status TEXT NOT NULL DEFAULT 'active',"
        " unsubscribe_token TEXT NOT NULL UNIQUE,"
        " created_at TEXT NOT NULL DEFAULT (datetime('now')),"
        " unsubscribed_at TEXT"
    )
    rate = (
        "CREATE TABLE IF NOT EXISTS signup_rate_limits ("
        " ip TEXT NOT NULL,"
        " window_start INTEGER NOT NULL,"
        " count INTEGER NOT NULL,"
        " PRIMARY KEY (ip, window_start)"
    )
    if create not in squash(schema):
        fail(errors, "schema.sql: subscribers table does not match the expected columns")
    if create not in squash(shared):
        fail(errors, "functions/_lib/subscribers.js: subscribers table does not match schema.sql")
    if rate not in squash(schema):
        fail(errors, "schema.sql: missing signup_rate_limits")
    if rate not in squash(shared):
        fail(errors, "functions/_lib/subscribers.js: missing signup_rate_limits")
    letter = (ROOT / "functions" / "_lib" / "latest-issue.js").read_text(encoding="utf-8")
    for bit in (
        "export function latestIssue",
        "unsubscribeUrl",
        "The Good Paper, Issue No. 1: December 16, 2026",
        "https://thegoodpaper.co/issues/2026-12-16/",
        "https://thegoodpaper.co/api/unsubscribe?token=",
        "https://neuralink.com/updates/robotic-arm-embodiment/",
        "https://www.tesla.com/robotaxi/safety",
    ):
        if bit not in letter:
            fail(errors, f"functions/_lib/latest-issue.js: missing {bit}")
    for headline in HEADLINES:
        if headline not in letter:
            fail(errors, f"functions/_lib/latest-issue.js: missing headline: {headline[:60]}")
    image_script = (ROOT / "scripts" / "make_og_image.py").read_text(encoding="utf-8")
    if "Traditional news asks what went worst." not in image_script:
        fail(errors, "scripts/make_og_image.py: missing the new motto")
    if "This paper asks what went best." not in image_script:
        fail(errors, "scripts/make_og_image.py: missing the second motto sentence")
    unsub = (ROOT / "functions" / "api" / "unsubscribe.js").read_text(encoding="utf-8")
    for bit in (
        "export async function onRequestGet",
        "export async function onRequestPost",
        "status = 'unsubscribed'",
        "unsubscribed_at = datetime('now')",
        "Unsubscribe from The Good Paper?",
        "Confirm unsubscribe",
        'method="post" action="/api/unsubscribe"',
        'name="token"',
        "You have been unsubscribed",
        "List-Unsubscribe=One-Click",
        "https://thegoodpaper.co/",
        'data-cf-beacon=',
    ):
        if bit not in unsub:
            fail(errors, f"functions/api/unsubscribe.js: missing {bit}")
    get_fn = unsub.split("export async function onRequestGet", 1)[-1].split("export async function onRequestPost", 1)[0]
    if "markUnsubscribed" in get_fn or "UPDATE" in get_fn:
        fail(errors, "functions/api/unsubscribe.js: GET must not unsubscribe")
    vendor = "button" + "down"
    old_embed = "embed-" + "subscribe"
    quiet_files = [
        ROOT / "js" / "subscribe.js",
        ROOT / "functions" / "_lib" / "latest-issue.js",
        ROOT / "functions" / "api" / "unsubscribe.js",
    ]
    quiet_files.extend(path for path in ROOT.rglob("*.html"))
    for quiet in quiet_files:
        if not quiet.is_file():
            continue
        lowered = quiet.read_text(encoding="utf-8").lower()
        if vendor in lowered or "api.resend.com" in lowered or "resend_api_key" in lowered:
            fail(errors, f"{rel(quiet)}: names the mail vendor")
    for candidate in ROOT.rglob("*"):
        if any(part in SKIP_DIRS for part in candidate.parts):
            continue
        if not candidate.is_file():
            continue
        data = candidate.read_bytes().lower()
        if vendor.encode("utf-8") in data:
            fail(errors, f"{rel(candidate)}: names the old mail vendor")
        if old_embed.encode("utf-8") in data:
            fail(errors, f"{rel(candidate)}: still has the old embed subscribe URL")


def check_motto(errors):
    old = (
        "Traditional news answers what is the worst thing "
        + "that happened in the world today."
    )
    first = "Traditional news asks what went worst."
    second = "This paper asks what went best."
    motto_pages = [
        ROOT / "index.html",
        ROOT / "issues" / "2026-12-16" / "index.html",
        ROOT / "404.html",
        ROOT / "README.md",
    ]
    for path in ROOT.rglob("*"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not path.is_file():
            continue
        if old.encode("utf-8") in path.read_bytes():
            fail(errors, f"{rel(path)}: still has the old motto")
    for path in motto_pages:
        text = path.read_text(encoding="utf-8")
        if first not in text or second not in text:
            fail(errors, f"{rel(path)}: missing the new motto")
    for path in (
        ROOT / "index.html",
        ROOT / "issues" / "2026-12-16" / "index.html",
        ROOT / "404.html",
    ):
        if 'class="motto-sentence"' not in path.read_text(encoding="utf-8"):
            fail(errors, f"{rel(path)}: motto sentences are not wrapped for clean line breaks")
    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    if ".motto-sentence" not in css or "inline-block" not in css:
        fail(errors, "css/styles.css: motto sentences are not inline blocks")


def check_stories(errors):
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    issue = (ROOT / "issues" / "2026-12-16" / "index.html").read_text(encoding="utf-8")
    archive = (ROOT / "archive" / "index.html").read_text(encoding="utf-8")
    for page_name, text in (("index.html", home), ("issues/2026-12-16/index.html", issue)):
        for headline in HEADLINES:
            if headline not in text:
                fail(errors, f"{page_name}: missing headline: {headline[:60]}")
    if HEADLINES[0] not in archive:
        fail(errors, "archive/index.html: missing the Issue No. 1 lead headline")
    if 'href="/issues/2026-12-16/"' not in archive:
        fail(errors, "archive/index.html: missing link to Issue No. 1")
    home_story = home.split('<section class="lead"', 1)[-1].split('<section class="mail"', 1)[0]
    issue_story = issue.split('<section class="lead"', 1)[-1].split('<section class="mail"', 1)[0]
    if home_story != issue_story:
        fail(errors, "front page and Issue No. 1 permalink stories differ")


def check_feed(errors):
    path = ROOT / "feed.xml"
    try:
        tree = ET.parse(path)
    except ET.ParseError as exc:
        fail(errors, f"feed.xml: {exc}")
        return
    root = tree.getroot()
    if root.tag != "rss" or root.attrib.get("version") != "2.0":
        fail(errors, "feed.xml: expected <rss version=\"2.0\">")
    channel = root.find("channel")
    if channel is None:
        fail(errors, "feed.xml: missing channel")
        return
    for tag in ("title", "link", "description"):
        node = channel.find(tag)
        if node is None or not (node.text or "").strip():
            fail(errors, f"feed.xml: channel missing {tag}")
    if (channel.findtext("title") or "").strip() != "The Good Paper":
        fail(errors, "feed.xml: channel title is not The Good Paper")
    if (channel.findtext("link") or "").strip() != "https://thegoodpaper.co/":
        fail(errors, "feed.xml: channel link is not https://thegoodpaper.co/")
    item = channel.find("item")
    if item is None:
        fail(errors, "feed.xml: missing item")
        return
    for tag in ("title", "link", "guid", "pubDate", "description"):
        node = item.find(tag)
        if node is None or not (node.text or "").strip():
            fail(errors, f"feed.xml: item missing {tag}")
    permalink = "https://thegoodpaper.co/issues/2026-12-16/"
    if (item.findtext("link") or "").strip() != permalink:
        fail(errors, "feed.xml: item link is not the Issue No. 1 permalink")
    if (item.findtext("guid") or "").strip() != permalink:
        fail(errors, "feed.xml: guid is not the Issue No. 1 permalink")


def check_image(errors):
    path = ROOT / "og-image.png"
    if not path.is_file():
        fail(errors, "og-image.png is missing")
        return
    try:
        from PIL import Image
    except ImportError:
        fail(errors, "Pillow is not installed, so og-image.png size was not checked")
        return
    with Image.open(path) as image:
        if image.size != (1200, 630):
            fail(errors, f"og-image.png is {image.size[0]}x{image.size[1]}, expected 1200x630")
        if image.format != "PNG":
            fail(errors, f"og-image.png format is {image.format}, expected PNG")


def check_llms(errors):
    text = (ROOT / "llms.txt").read_text(encoding="utf-8")
    for bit in (
        "https://thegoodpaper.co/",
        "https://thegoodpaper.co/archive/",
        "https://thegoodpaper.co/feed.xml",
        "Issue No. 1",
        "https://neuralink.com/updates/robotic-arm-embodiment/",
        "https://www.tesla.com/robotaxi/safety",
        "Never feature nonprofits, charities, or donations.",
        "A reader who reads ONLY the headlines must come away accurately educated about what actually happened and how it works. Every headline must state the concrete mechanism and real-world result in plain English, with zero vague or cutesy phrasing and zero company/brand names.",
    ):
        if bit not in text:
            fail(errors, f"llms.txt: missing {bit}")
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    if "A reader who reads ONLY the headlines must come away accurately educated about what actually happened and how it works." not in readme:
        fail(errors, "README.md: missing the headline-only reader rule")


def local_path(url):
    if url.startswith(("http://", "https://", "mailto:", "data:")):
        return None
    if url.startswith("#"):
        return "hash", url[1:]
    path = url.split("#", 1)[0].split("?", 1)[0]
    anchor = url.split("#", 1)[1] if "#" in url else ""
    if path in ("", "/"):
        file_path = ROOT / "index.html"
        request = "/"
    elif path.endswith("/"):
        file_path = ROOT / path.strip("/") / "index.html"
        request = path
    else:
        file_path = ROOT / path.lstrip("/")
        request = path
    return "file", file_path, request, anchor


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        return


def check_links(errors):
    html_files = sorted(
        path for path in ROOT.rglob("*.html")
        if not any(part in SKIP_DIRS for part in path.parts)
    )
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", 0), QuietHandler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{port}"
    seen = set()
    try:
        for path in html_files:
            text = path.read_text(encoding="utf-8")
            ids = set(ID_RE.findall(text))
            for url in HREF_RE.findall(text):
                parsed = local_path(url)
                if parsed is None:
                    continue
                if parsed[0] == "hash":
                    if parsed[1] and parsed[1] not in ids:
                        fail(errors, f"{rel(path)}: missing id for {url}")
                    continue
                _, file_path, request, anchor = parsed
                if anchor and anchor not in ids and request.rstrip("/") == "/" + rel(path).removesuffix("index.html").rstrip("/"):
                    # Anchor on this same document.
                    if anchor not in ids:
                        fail(errors, f"{rel(path)}: missing id {anchor} for {url}")
                if not file_path.is_file():
                    fail(errors, f"{rel(path)}: {url} does not match a file")
                    continue
                if request in seen:
                    continue
                seen.add(request)
                try:
                    with urlopen(base + request, timeout=5) as response:
                        status = response.status
                        body = response.read(64)
                except HTTPError as exc:
                    fail(errors, f"{request}: HTTP {exc.code}")
                    continue
                except URLError as exc:
                    fail(errors, f"{request}: {exc}")
                    continue
                if status != 200:
                    fail(errors, f"{request}: HTTP {status}")
                if not body:
                    fail(errors, f"{request}: empty response")
        for request in (
            "/",
            "/archive/",
            "/issues/2026-12-16/",
            "/feed.xml",
            "/llms.txt",
            "/og-image.png",
            "/css/styles.css",
            "/favicon.svg",
            "/js/subscribe.js",
        ):
            if request in seen:
                continue
            try:
                with urlopen(base + request, timeout=5) as response:
                    if response.status != 200:
                        fail(errors, f"{request}: HTTP {response.status}")
            except HTTPError as exc:
                fail(errors, f"{request}: HTTP {exc.code}")
    finally:
        server.shutdown()


WET_BLANKETS = (
    "the label warns",
    "remain investigational",
    "does not replace routine screening",
)
SOURCE_MONTHS = (
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
)
SOURCE_BLOCK_RE = re.compile(r'<p class="source">(.*?)</p>', re.S | re.I)
ANCHOR_RE = re.compile(r"<a\b[^>]*>(.*?)</a>", re.S | re.I)
TAG_RE = re.compile(r"<[^>]+>")
JS_SOURCE_RE = re.compile(r'\["([^"]+)",\s*"https?://')
YEAR_RE = re.compile(r"\b20\d{2}\b")


def published_copies():
    paths = [
        ROOT / "index.html",
        ROOT / "archive" / "index.html",
        ROOT / "feed.xml",
        ROOT / "functions" / "_lib" / "latest-issue.js",
        ROOT / "llms.txt",
    ]
    issues = ROOT / "issues"
    if issues.is_dir():
        paths.extend(sorted(issues.glob("*/index.html")))
    return paths


def copy_for_phrases(path, text):
    if path.name == "llms.txt" and "## Editorial policy" in text:
        return text.split("## Editorial policy", 1)[0]
    return text


def visible_text(fragment):
    return " ".join(TAG_RE.sub(" ", fragment).split())


def check_source_label(errors, where, label):
    text = " ".join(label.split())
    if len(text) > 35:
        fail(errors, f"{where}: source link is {len(text)} characters (max 35): {text}")
    if YEAR_RE.search(text) or any(month in text for month in SOURCE_MONTHS):
        fail(errors, f"{where}: source link includes a date: {text}")
    if "," in text:
        fail(errors, f"{where}: source link is more than an outlet name: {text}")


def check_house_style(errors):
    for path in published_copies():
        if not path.is_file():
            fail(errors, f"missing {rel(path)}")
            continue
        text = path.read_text(encoding="utf-8")
        lowered = copy_for_phrases(path, text).lower()
        for phrase in WET_BLANKETS:
            if phrase in lowered:
                fail(errors, f"{rel(path)}: wet-blanket phrase: {phrase}")
        if path.suffix == ".html":
            for block in SOURCE_BLOCK_RE.findall(text):
                shown = visible_text(block)
                if shown.lower().startswith("source"):
                    fail(errors, f"{rel(path)}: source line still starts with a Sources label")
                for label in ANCHOR_RE.findall(block):
                    check_source_label(errors, rel(path), visible_text(label))
        if path.name == "feed.xml":
            if "Sources:" in text or "Source:" in text:
                fail(errors, "feed.xml: source line still uses a Sources label")
            for label in ANCHOR_RE.findall(text):
                shown = visible_text(label)
                if shown.lower().startswith("http"):
                    continue
                check_source_label(errors, "feed.xml", shown)
        if path.name == "latest-issue.js":
            if "sourceLabel" in text or "Sources:" in text or "Source:" in text:
                fail(errors, "functions/_lib/latest-issue.js: source line still uses a Sources label")
            for label in JS_SOURCE_RE.findall(text):
                check_source_label(errors, "functions/_lib/latest-issue.js", label)

    for path in ROOT.rglob("*.html"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        text = path.read_text(encoding="utf-8")
        if "<p class=\"ear\">Issue No. 1</p>" in text:
            fail(errors, f"{rel(path)}: masthead repeats Issue No. 1 in an ear")
        if "Stories on this page are linked to the sources above." in text:
            fail(errors, f"{rel(path)}: filler footer note is back")
        if "A free weekly issue, delivered by email." in text:
            fail(errors, f"{rel(path)}: signup line is repeated under the form")
        if path in STORY_PAGES:
            folio = re.search(r'<nav class="folio".*?</nav>', text, re.S)
            if folio is None:
                fail(errors, f"{rel(path)}: missing the paper nav")
            elif ">Issue No. 1<" in folio.group(0):
                fail(errors, f"{rel(path)}: nav repeats Issue No. 1")
            else:
                nav = folio.group(0)
                for bit in (">Latest<", ">Archive<", ">RSS<"):
                    if bit not in nav:
                        fail(errors, f"{rel(path)}: nav missing {bit}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    motto = re.search(r"\.motto\s*\{([^}]*)\}", css, re.S)
    if motto is None or "font-style: italic" not in motto.group(1):
        fail(errors, "css/styles.css: masthead motto is not italic")
    deck = re.search(r"(?<![\w.-])\.deck\s*\{([^}]*)\}", css, re.S)
    if deck is None or "font-style: normal" not in deck.group(1):
        fail(errors, "css/styles.css: story decks are not roman")
    story_deck = re.search(
        r"\.lead \.deck,\s*\.brief \.deck\s*\{([^}]*)\}",
        css,
        re.S,
    )
    if story_deck is None:
        fail(errors, "css/styles.css: missing the lead and brief deck rule")
    else:
        block = story_deck.group(1)
        if "font-style: normal" not in block:
            fail(errors, "css/styles.css: lead and brief decks are not roman")
        height = re.search(r"line-height:\s*([0-9.]+)", block)
        if height is None or not 1.6 <= float(height.group(1)) <= 1.65:
            fail(errors, "css/styles.css: story line-height must be 1.6 to 1.65")
    base_css = css.split("@media", 1)[0]
    brief = re.search(r"\.brief\s*\{[^}]*padding:\s*([0-9.]+)rem", base_css, re.S)
    if brief is None or float(brief.group(1)) < 1.15:
        fail(errors, "css/styles.css: stories need more vertical space")
    if "@media (max-width: 700px)" not in css:
        fail(errors, "css/styles.css: missing the phone layout")
    else:
        mobile = css.split("@media (max-width: 700px)", 1)[1].split("@media", 1)[0]
        pad = re.search(
            r"\.sheet\s*\{[^}]*padding:\s*[0-9.]+rem\s+([0-9.]+)rem",
            mobile,
            re.S,
        )
        if pad is None or float(pad.group(1)) < 1.25:
            fail(errors, "css/styles.css: phone pages need more side padding")


def main():
    errors = []
    check_required_files(errors)
    dash_hits = check_dashes(errors)
    check_html(errors)
    check_form(errors)
    check_subscribe(errors)
    check_motto(errors)
    check_stories(errors)
    check_house_style(errors)
    check_feed(errors)
    check_image(errors)
    check_llms(errors)
    check_links(errors)
    if errors:
        print(f"{len(errors)} check(s) failed:")
        for error in errors:
            print(f"- {error}")
        return 1
    print("All checks passed.")
    print(f"Dash scan: 0 em dashes and 0 en dashes (extra hits recorded: {dash_hits}).")
    print("feed.xml parses as RSS 2.0.")
    print("og-image.png is a 1200x630 PNG.")
    print("Internal links resolve from the repository root.")
    print("Signup posts to /api/subscribe.")
    print("Editorial checks passed: no wet-blanket phrases, short source names, roman story type.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
