#!/usr/bin/env bash
set -Eeuo pipefail
source "$(dirname "$0")/../lib/common.sh"
require_command python3
python3 "$APP_ROOT/tools/commands/generate_manifest.py" "${1:-$APP_ROOT/markdown}" "${2:-$APP_ROOT/data/manifest.json}"
