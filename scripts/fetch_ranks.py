"""
fetch_ranks.py: work out my Codeforces and AtCoder ranks and save them to data/ranks.json.

Run by .github/workflows/pages.yml every few hours before the site is published. The sites don't
let a webpage read these numbers directly (Codeforces' full ranking list and AtCoder's profile page
block other websites), so this small script does it on GitHub's side instead.
Anything it can't fetch keeps its previous value.
"""
import json
import re
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

HANDLE = "al95ireyiz"
OUT = Path(__file__).resolve().parent.parent / "data" / "ranks.json"


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "portfolio-rank-updater"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8")


def codeforces():
    users = json.loads(get("https://codeforces.com/api/user.ratedList?activeOnly=true&includeRetired=false"))["result"]
    users.sort(key=lambda u: -u["rating"])
    me = next(u for u in users if u["handle"].lower() == HANDLE)
    country = [u for u in users if u.get("country") == me.get("country")]
    return {
        "rating": me["rating"],
        "maxRating": me["maxRating"],
        "title": me["rank"].title(),
        "worldRank": 1 + sum(1 for u in users if u["rating"] > me["rating"]),
        "worldTotal": len(users),
        "country": me.get("country"),
        "countryRank": 1 + sum(1 for u in country if u["rating"] > me["rating"]),
        "countryTotal": len(country),
    }


def atcoder():
    html = get(f"https://atcoder.jp/users/{HANDLE}")
    cell = lambda name: re.sub(r"<[^>]+>|\s+", " ", re.search(rf"<th[^>]*>{name}</th>\s*<td[^>]*>(.*?)</td>", html, re.S).group(1)).strip()
    rank = cell("Rank")                       # e.g. "9592nd (Top 7.66%)"
    return {
        "rating": int(re.search(r"\d+", cell("Rating")).group()),
        "maxRating": int(re.search(r"\d+", cell("Highest Rating")).group()),
        "worldRank": int(re.search(r"\d+", rank).group()),
        "topPercent": float(re.search(r"Top ([\d.]+)%", rank).group(1)),
    }


data = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
for name, fetch in [("codeforces", codeforces), ("atcoder", atcoder)]:
    try:
        data[name] = fetch()
    except Exception as e:                    # keep the old numbers if a site is down
        print(f"{name}: {e}", file=sys.stderr)
data["updated"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ")
OUT.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
print(json.dumps(data, indent=2))
