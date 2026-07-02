#!/usr/bin/env bash
set -Eeuo pipefail
source "$(dirname "$0")/../lib/common.sh"
PORT="${PORT:-8080}"
HOST="${HOST:-127.0.0.1}"
MARKDOWN_DIR="${MARKDOWN_DIR:-$APP_ROOT/markdown}"

cleanup() {
  local status=$?
  if [[ $status -eq 130 ]]; then
    echo "[OK] Aplicação encerrada pelo usuário sem erro. / Application stopped by user without error."
    exit 0
  fi
  exit "$status"
}
trap cleanup EXIT

require_command python3
log "Servidor local: http://${HOST}:${PORT}"
log "Diretório Markdown: ${MARKDOWN_DIR}"
log "Para encerrar: pressione Ctrl+C"
cd "$APP_ROOT"
MARKDOWN_DIR="$MARKDOWN_DIR" python3 tools/server.py --host "$HOST" --port "$PORT"
