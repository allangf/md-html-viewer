#!/usr/bin/env python3
"""Generate a static manifest for Markdown Dynamic HTML Viewer.

This command is intentionally dependency-free and works on Linux, macOS and
Windows with Python 3. It scans a Markdown directory recursively and writes the
JSON contract consumed by the HTML viewer.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
from pathlib import Path


def safe_title(path: Path) -> str:
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return path.stem.replace("-", " ").replace("_", " ").title()
    match = re.search(r"^#\s+(.+)$", text, re.M)
    if match:
        return match.group(1).strip()
    return path.stem.replace("-", " ").replace("_", " ").title()


def build_manifest(markdown_dir: Path) -> dict:
    files = []
    for path in sorted(markdown_dir.rglob("*.md")):
        stat = path.stat()
        files.append(
            {
                "path": path.relative_to(markdown_dir).as_posix(),
                "title": safe_title(path),
                "size": stat.st_size,
                "mtime": int(stat.st_mtime),
            }
        )
    return {
        "version": 1,
        "root": "markdown",
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "files": files,
    }


def parse_args() -> argparse.Namespace:
    app_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description="Generate Markdown viewer manifest")
    parser.add_argument(
        "markdown_dir",
        nargs="?",
        default=str(app_root / "markdown"),
        help="Directory containing Markdown files. Default: ./markdown",
    )
    parser.add_argument(
        "output_file",
        nargs="?",
        default=str(app_root / "data" / "manifest.json"),
        help="Output manifest path. Default: ./data/manifest.json",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    markdown_dir = Path(args.markdown_dir).expanduser().resolve()
    output_file = Path(args.output_file).expanduser().resolve()

    if not markdown_dir.is_dir():
        print(f"[ERROR] Markdown directory not found: {markdown_dir}", file=sys.stderr)
        return 2

    output_file.parent.mkdir(parents=True, exist_ok=True)
    manifest = build_manifest(markdown_dir)
    output_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Manifest generated: {output_file} ({len(manifest['files'])} file(s))")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
