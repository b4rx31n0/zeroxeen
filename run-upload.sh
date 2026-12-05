#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export UPLOAD_PORT="${UPLOAD_PORT:-9090}"
export UPLOAD_DIR="${UPLOAD_DIR:-$HOME/workspace/www}"
export UPLOAD_TOKEN="${UPLOAD_TOKEN:-ubah-token-ini}"
echo "zeroxeen upload-only server"
echo "  port : $UPLOAD_PORT"
echo "  dir  : $UPLOAD_DIR"
echo "  token: (dari env UPLOAD_TOKEN)"
exec node "$DIR/tools/upload-server.js"
