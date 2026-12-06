# /// script
# requires-python = ">=3.12"
# dependencies = ["trafilatura>=2.0", "playwright>=1.50"]
# ///
"""Fetch one page and print its main content as markdown (with a YAML metadata header).

Called by scripts/webfetch.mjs; run through `uv run`, which installs the dependencies on first use.
Boilerplate (menus, cookie banners, share buttons, footers) is dropped by trafilatura, so the saved
copy costs far fewer tokens to read than the raw page.

  uv run scripts/webextract.py <url> [--js] [--html-out FILE]
  uv run scripts/webextract.py --file page.html [--url URL]      # re-extract a saved page

--js renders the page in headless Chromium first (for pages that build their content with
JavaScript). Without it, a plain fetch is tried and, if it yields too little text, Chromium is
tried automatically. Exit 2 = nothing usable extracted.
"""

import argparse
import sys
import urllib.request
import warnings

warnings.filterwarnings("ignore")
import trafilatura  # noqa: E402

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
MIN_CHARS = 400


def fetch_plain(url: str) -> tuple[str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en,fi;q=0.8"})
    with urllib.request.urlopen(req, timeout=30) as res:
        ctype = res.headers.get("Content-Type", "")
        return res.read().decode(res.headers.get_content_charset() or "utf-8", "replace"), ctype


def fetch_js(url: str) -> str:
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(user_agent=UA)
        page.goto(url, wait_until="networkidle", timeout=45000)
        html = page.content()
        browser.close()
        return html


def extract(html: str, url: str | None) -> str:
    md = trafilatura.extract(
        html,
        url=url,
        output_format="markdown",
        with_metadata=True,
        include_links=False,
        include_tables=True,
        include_formatting=True,
        favor_recall=True,
    )
    return md or ""


def body_len(md: str) -> int:
    # Length without the metadata header.
    if md.startswith("---"):
        end = md.find("\n---", 3)
        if end != -1:
            return len(md[end + 4 :].strip())
    return len(md.strip())


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("url", nargs="?")
    ap.add_argument("--js", action="store_true")
    ap.add_argument("--file")
    ap.add_argument("--html-out")
    a = ap.parse_args()

    if a.file:
        html = open(a.file, encoding="utf-8", errors="replace").read()
        md = extract(html, a.url)
        if body_len(md) < MIN_CHARS:
            return 2
        sys.stdout.write(md.rstrip() + "\n")
        return 0

    if not a.url:
        ap.error("url or --file required")

    html, ctype, how = "", "", "plain"
    if not a.js:
        try:
            html, ctype = fetch_plain(a.url)
        except Exception as e:  # noqa: BLE001
            print(f"plain fetch failed: {e}", file=sys.stderr)

    # Plain text / markdown (raw GitHub files, .md docs): keep as is.
    if html and ("text/plain" in ctype or "markdown" in ctype):
        if a.html_out:
            open(a.html_out, "w", encoding="utf-8").write(html)
        sys.stdout.write(f"---\nurl: {a.url}\nsource: raw\n---\n" + html.rstrip() + "\n")
        return 0

    md = extract(html, a.url) if html else ""
    if body_len(md) < MIN_CHARS:
        try:
            html, how = fetch_js(a.url), "js"
            md = extract(html, a.url)
        except Exception as e:  # noqa: BLE001
            print(f"js render failed: {e}", file=sys.stderr)

    if body_len(md) < MIN_CHARS:
        print(f"only {body_len(md)} chars of main text extracted - not saved", file=sys.stderr)
        return 2

    if a.html_out:
        open(a.html_out, "w", encoding="utf-8").write(html)
    print(f"fetched via {how}", file=sys.stderr)
    sys.stdout.write(md.rstrip() + "\n")
    return 0


if __name__ == "__main__":
    sys.exit(main())
