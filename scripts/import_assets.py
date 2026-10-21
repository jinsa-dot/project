"""Copy the portfolio's published assets into this repository, verifying bytes."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import hashlib
import json
import urllib.request

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / "import-assets.json").read_text())
source = manifest["source"].rstrip("/")


def import_asset(asset):
    relative = Path(asset["path"])
    if relative.is_absolute() or ".." in relative.parts:
        raise ValueError("Invalid asset path")
    target = root / relative
    if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == asset["sha256"]:
        return
    request = urllib.request.Request(source + "/" + relative.as_posix(), headers={"User-Agent": "JinsaPortfolioMigration/1.0"})
    with urllib.request.urlopen(request, timeout=120) as response:
        data = response.read()
    if len(data) != asset["bytes"] or hashlib.sha256(data).hexdigest() != asset["sha256"]:
        raise ValueError("Asset validation failed: " + str(relative))
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    print("Imported " + str(relative), flush=True)


with ThreadPoolExecutor(max_workers=4) as pool:
    list(pool.map(import_asset, manifest["assets"]))
print("All portfolio assets imported and verified.", flush=True)
