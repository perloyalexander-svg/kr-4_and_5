#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
mkdir -p "$ROOT/public"

(
  cd "$ROOT/delivery"
  GOOS=js GOARCH=wasm go build -ldflags="-s -w" -o "$ROOT/public/delivery.wasm" .
)

GOROOT=$(go env GOROOT)
if [ -f "$GOROOT/lib/wasm/wasm_exec.js" ]; then
  cp "$GOROOT/lib/wasm/wasm_exec.js" "$ROOT/public/wasm_exec.js"
else
  cp "$GOROOT/misc/wasm/wasm_exec.js" "$ROOT/public/wasm_exec.js"
fi
