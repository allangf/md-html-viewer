#!/usr/bin/env bash
set -Eeuo pipefail
IFS=$'\n\t'
APP_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
log(){ printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"; }
fail(){ printf '[ERRO] %s\n' "$*" >&2; exit 1; }
require_command(){ command -v "$1" >/dev/null 2>&1 || fail "Comando obrigatório não encontrado: $1"; }
normalize_dir(){ local dir="${1:-}"; [[ -n "$dir" ]] || fail "Diretório não informado"; [[ -d "$dir" ]] || fail "Diretório inexistente: $dir"; (cd "$dir" && pwd); }
