#!/usr/bin/env python3
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import NoReturn

APP_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_MARKDOWN_ROOT = APP_ROOT / "markdown"


def eprint(message: str) -> None:
    print(message, file=sys.stderr, flush=True)


def fail(message: str, code: int = 2) -> NoReturn:
    eprint(f"[ERROR] {message}")
    raise SystemExit(code)


def resolve_markdown_root(raw_path: str | None) -> Path:
    candidate = Path(raw_path or DEFAULT_MARKDOWN_ROOT).expanduser()
    if not candidate.is_absolute():
        candidate = (APP_ROOT / candidate).resolve()
    else:
        candidate = candidate.resolve()
    if not candidate.exists():
        fail(f"Markdown directory not found: {candidate}")
    if not candidate.is_dir():
        fail(f"Markdown path is not a directory: {candidate}")
    return candidate


def safe_title(path: Path) -> str:
    try:
        text = path.read_text(encoding="utf-8", errors="replace")
        match = re.search(r"^#\s+(.+)$", text, re.M)
        if match:
            return match.group(1).strip()
    except OSError as exc:
        eprint(f"[WARN] Could not read title from {path}: {exc}")
    return path.stem.replace("-", " ").replace("_", " ").title()


def build_manifest(markdown_root: Path) -> dict:
    files = []
    for path in sorted(markdown_root.rglob("*.md")):
        try:
            rel = path.relative_to(markdown_root).as_posix()
            stat = path.stat()
            files.append(
                {
                    "path": rel,
                    "title": safe_title(path),
                    "size": stat.st_size,
                    "mtime": int(stat.st_mtime),
                }
            )
        except OSError as exc:
            eprint(f"[WARN] Skipping unreadable file {path}: {exc}")
    return {
        "version": 1,
        "root": "markdown",
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "files": files,
    }


class MarkdownViewerHandler(SimpleHTTPRequestHandler):
    markdown_root: Path = DEFAULT_MARKDOWN_ROOT

    def log_message(self, fmt: str, *args) -> None:  # quieter, structured terminal output
        sys.stderr.write("[HTTP] %s - %s\n" % (self.address_string(), fmt % args))

    def translate_path(self, path: str) -> str:
        clean_path = path.split("?", 1)[0].split("#", 1)[0]
        if clean_path.startswith("/markdown/"):
            rel = clean_path[len("/markdown/") :]
            target = (self.markdown_root / rel).resolve()
            try:
                target.relative_to(self.markdown_root)
            except ValueError:
                return str(self.markdown_root / "__blocked__")
            return str(target)
        return super().translate_path(path)

    def do_GET(self) -> None:
        if self.path.split("?", 1)[0] == "/api/tree":
            try:
                payload = json.dumps(build_manifest(self.markdown_root), ensure_ascii=False).encode(
                    "utf-8"
                )
                self.send_response(200)
                self.send_header("Content-Type", "application/json; charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(payload)))
                self.end_headers()
                self.wfile.write(payload)
            except OSError as exc:
                self.send_error(500, f"Could not build Markdown tree: {exc}")
                eprint(f"[ERROR] Could not build Markdown tree: {exc}")
            return
        super().do_GET()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Markdown Dynamic HTML Viewer local server",
        formatter_class=argparse.ArgumentDefaultsHelpFormatter,
    )
    parser.add_argument("--host", default="127.0.0.1", help="Bind address")
    parser.add_argument(
        "--port", type=int, default=int(os.environ.get("PORT", "8080")), help="HTTP port"
    )
    parser.add_argument(
        "--markdown-dir", default=os.environ.get("MARKDOWN_DIR"), help="Markdown directory"
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    markdown_root = resolve_markdown_root(args.markdown_dir)
    MarkdownViewerHandler.markdown_root = markdown_root

    os.chdir(APP_ROOT)
    try:
        server = ThreadingHTTPServer((args.host, args.port), MarkdownViewerHandler)
    except OSError as exc:
        fail(f"Could not start server at http://{args.host}:{args.port}: {exc}", code=98)

    print("[OK] Markdown Dynamic HTML Viewer started")
    print(f"[OK] URL: http://{args.host}:{args.port}")
    print(f"[OK] Markdown directory: {markdown_root}")
    print("[INFO] Press Ctrl+C to stop. Encerrar: Ctrl+C.")

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[OK] Shutdown requested by user. Encerramento solicitado pelo usuário.")
    finally:
        server.server_close()
        print("[OK] Server stopped cleanly. Servidor encerrado sem erros.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
