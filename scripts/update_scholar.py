"""Refresh scholar.json from the public Google Scholar profile.

Runs daily in GitHub Actions. If Scholar blocks the request or the page
cannot be parsed, the existing scholar.json is left unchanged.
"""
import datetime
import json
import sys
import urllib.request
from html.parser import HTMLParser

USER = "XY_yRYkAAAAJ"
URL = f"https://scholar.google.com/citations?user={USER}&hl=en&cstart=0&pagesize=100"
FILE = "scholar.json"
EXCLUDE = ["computer for ai-based predictive risk"]  # registered design, not a paper
KEEPALIVE_DAYS = 25  # commit at least monthly so GitHub keeps the schedule active


class ScholarPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.totals, self.years, self.bars, self.articles = [], [], [], []
        self.cap = None  # (field, tag) being captured
        self.buf = ""
        self.bar_right = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        cls = (a.get("class") or "").split()
        right = None
        for part in (a.get("style") or "").split(";"):
            if part.strip().startswith("right:"):
                right = int("".join(ch for ch in part if ch.isdigit()) or 0)
        if tag == "td" and "gsc_rsb_std" in cls:
            self._start("total", tag)
        elif tag == "span" and "gsc_g_t" in cls:
            self.year_right = right
            self._start("year", tag)
        elif tag == "a" and "gsc_g_a" in cls:
            self.bar_right = right
        elif tag == "span" and "gsc_g_al" in cls:
            self._start("bar", tag)
        elif tag == "tr" and "gsc_a_tr" in cls:
            self.articles.append({"title": "", "year": None, "cites": 0})
        elif self.articles and tag == "a" and "gsc_a_at" in cls:
            self._start("title", tag)
        elif self.articles and tag == "a" and "gsc_a_ac" in cls:
            self._start("cites", tag)
        elif self.articles and tag == "span" and "gsc_a_h" in cls:
            self._start("ayear", tag)

    def _start(self, field, tag):
        self.cap, self.buf = (field, tag), ""

    def handle_data(self, data):
        if self.cap:
            self.buf += data

    def handle_endtag(self, tag):
        if not self.cap or tag != self.cap[1]:
            return
        field, text = self.cap[0], self.buf.strip()
        self.cap = None
        if field == "total" and text.isdigit():
            self.totals.append(int(text))
        elif field == "year" and text.isdigit():
            self.years.append((self.year_right, int(text)))
        elif field == "bar" and text.isdigit():
            self.bars.append((self.bar_right, int(text)))
        elif field == "title":
            self.articles[-1]["title"] = " ".join(text.split())
        elif field == "cites" and text.isdigit():
            self.articles[-1]["cites"] = int(text)
        elif field == "ayear" and text.isdigit():
            self.articles[-1]["year"] = int(text)


def fetch():
    req = urllib.request.Request(URL, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                      "(KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
    })
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def main():
    with open(FILE, encoding="utf-8") as f:
        old = json.load(f)
    try:
        page = fetch()
    except Exception as e:  # blocked, CAPTCHA, network error
        print(f"Scholar not reachable ({e}); keeping existing data.")
        return
    p = ScholarPage()
    p.feed(page)
    if len(p.totals) < 6:
        print("Scholar page not parsed (likely a CAPTCHA); keeping existing data.")
        return
    by_year = {}
    for right, year in p.years:  # each bar sits a few px right of its year label
        near = [c for r, c in p.bars if right is not None and r is not None and abs(r - right) <= 12]
        by_year[str(year)] = near[0] if near else 0
    articles = [a for a in p.articles if a["title"]
                and not any(x in a["title"].lower() for x in EXCLUDE)]
    new = {
        "citations": p.totals[0], "h_index": p.totals[2], "i10_index": p.totals[4],
        "by_year": by_year, "articles": articles,
    }
    if new["citations"] < 0.8 * old.get("citations", 0) or not articles:
        print("Parsed data looks incomplete; keeping existing data.")
        return
    same = all(new[k] == old.get(k) for k in new)
    today = datetime.date.today()
    last = datetime.date.fromisoformat(old.get("updated", "2000-01-01"))
    if same and (today - last).days < KEEPALIVE_DAYS:
        print("No change.")
        return
    new = {"updated": today.isoformat(), "source": f"https://scholar.google.com/citations?user={USER}", **new}
    with open(FILE, "w", encoding="utf-8") as f:
        json.dump(new, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("scholar.json updated.")


if __name__ == "__main__":
    sys.exit(main())
