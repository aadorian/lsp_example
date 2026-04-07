#!/usr/bin/env bash
# Opens VS Code with this extension loaded (Extension Development Host) and opens examples/demo.sh.
# Usage: from anywhere:  /path/to/repo/examples/apply-extension.sh
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT" 
kk
npm run compile
if ! command -v code >/dev/null 2>&1; then
  echo "Install the VS Code CLI: Command Palette → 'Shell Command: Install code command in PATH'" >&2
  exit 1
fi
exec code --extensionDevelopmentPath="$ROOT" "$ROOT/examples/demo.sh"
