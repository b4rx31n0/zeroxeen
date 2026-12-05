#!/usr/bin/env bash
set -e
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export LANDING_PORT="${LANDING_PORT:-7070}"
echo "zeroxeen landing page"
echo "  port: $LANDING_PORT"
exec node "$DIR/tools/landing-server.js"
