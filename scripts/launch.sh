#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
npm run compile
if ! command -v code >/dev/null 2>&1; then
  echo "The 'code' command was not found on PATH." >&2
  echo "In VS Code: Command Palette → 'Shell Command: Install code command in PATH'" >&2
  exit 1
fi
exec code --extensionDevelopmentPath="$ROOT" "$@"
