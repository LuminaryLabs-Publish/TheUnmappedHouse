"""Compare a deployed game with the reviewed runtime. No repository authentication needed."""
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
from pathlib import Path
import os
from urllib.request import urlopen
from urllib.parse import urljoin

root = Path(__file__).resolve().parents[1]
release = json.loads((root / "docs/production/release.json").read_text())
site = os.environ.get("GAME_URL", "https://luminarylabs-publish.github.io/TheUnmappedHouse/").rstrip("/") + "/"
assets = {p: h for p, h in release["files"].items() if not p.startswith(".github/")}
assets[""] = assets["index.html"]


def check(path):
    with urlopen(urljoin(site, path), timeout=35) as response:
        if response.status != 200:
            raise ValueError(f"{path} returned {response.status}")
        content = response.read()
    if sha256(content).hexdigest() != assets[path]:
        raise ValueError(f"Unexpected bytes at {path or site}")
    return len(content)


with ThreadPoolExecutor(max_workers=4) as pool:
    sizes = list(pool.map(check, assets))
print(json.dumps({"site":site, "runtime":release["source"], "files":len(assets)-1,
                  "rootMatchesIndex":True, "bytesIncludingRoot":sum(sizes)}))
