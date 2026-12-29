#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
bun install --frozen-lockfile --ignore-scripts --silent
bunx tsc --noEmit -p . & types=$!
bun run lint & lint=$!
bun run test & tests=$!
status=0
for check in "$types" "$lint" "$tests"; do wait "$check" || status=1; done
[ "$status" = 0 ] || { echo "KO  module n8n" >&2; exit 1; }
echo "OK  module n8n"
