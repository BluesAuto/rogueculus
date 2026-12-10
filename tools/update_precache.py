"""Regenerate the PRECACHE list in sw.js and bump its VERSION.

Run this after adding, removing or changing any game file:

    python tools/update_precache.py

Phones pick up the new files the next time they open the game online.
tests/offline.test.js fails if you forget.
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUNTIME_DIRS = ["css", "icons", "js", "vendor/katex", "art"]
SKIP = {"LICENSE", "package.json"}


def runtime_files():
    files = ["./", "index.html", "manifest.webmanifest"]
    for d in RUNTIME_DIRS:
        base = ROOT / d
        if not base.exists():
            continue
        for path in sorted(base.rglob("*")):
            if path.is_file() and path.name not in SKIP:
                files.append(path.relative_to(ROOT).as_posix())
    return files


def main():
    sw_path = ROOT / "sw.js"
    sw = sw_path.read_text(encoding="utf-8")
    listing = "\n".join(f'  "{f}",' for f in runtime_files())
    sw = re.sub(r"const PRECACHE = \[\n.*?\n\];", f"const PRECACHE = [\n{listing}\n];", sw, flags=re.S)
    version = int(re.search(r'const VERSION = "v(\d+)";', sw).group(1)) + 1
    sw = re.sub(r'const VERSION = "v\d+";', f'const VERSION = "v{version}";', sw)
    sw_path.write_text(sw, encoding="utf-8")
    print(f"sw.js: {len(runtime_files())} files, VERSION v{version}")


if __name__ == "__main__":
    main()
