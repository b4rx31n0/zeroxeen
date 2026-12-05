#!/usr/bin/env bash
# zeroxeen - cross-platform launcher (Linux laptop / Termux / proot)
# Runs the web panel (core service) with sensible defaults.

set -euo pipefail

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
DIM='\033[2m'
NC='\033[0m'

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export SERVER_DIR="$DIR"
export BASE_DIR="$DIR"

# Termux detection / sane defaults
if [ -n "${PREFIX:-}" ] && [ -d "${PREFIX}/bin" ]; then
  export PATH="$PREFIX/bin:${PATH:-}"
  export HOME="${HOME:-/data/data/com.termux/files/home}"
fi

export PANEL_PORT="${PANEL_PORT:-8080}"
export PANEL_USER="${PANEL_USER:-admin}"
# Do not override an existing password config; server handles defaults.
export INITIAL_PASSWORD="${INITIAL_PASSWORD:-123456}"
# Lightweight default for low-RAM devices (can be overridden)
export NODE_OPTIONS="${NODE_OPTIONS:---max-old-space-size=128}"

mkdir -p "$DIR/logs" "$HOME/workspace" 2>/dev/null || mkdir -p "$DIR/logs"

# If chosen port is busy, auto-pick next free port (helps on Termux restarts)
is_port_busy() {
  local p="$1"
  if command -v node >/dev/null 2>&1; then
    node -e "const net=require('net');const s=net.createServer();s.once('error',()=>process.exit(1));s.once('listening',()=>s.close(()=>process.exit(0)));s.listen(${p},'127.0.0.1');" >/dev/null 2>&1 && return 1 || return 0
  fi
  return 1
}
if [ -z "${PANEL_PORT_SET:-}" ] && is_port_busy "$PANEL_PORT"; then
  for p in 8081 8082 8083 8090 3000; do
    if ! is_port_busy "$p"; then
      echo -e "  ${YELLOW}!${NC} port ${PANEL_PORT} dipakai, pindah ke ${p}"
      export PANEL_PORT="$p"
      break
    fi
  done
fi

SERVER_JS="$DIR/panel/server.js"
if [ ! -f "$SERVER_JS" ]; then
  echo -e "${RED}✗ panel/server.js tidak ditemukan di $DIR${NC}" >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo -e "${RED}✗ Node.js belum terpasang.${NC}" >&2
  echo -e "  ${DIM}Termux : pkg install nodejs${NC}" >&2
  echo -e "  ${DIM}Ubuntu/Debian: sudo apt install nodejs npm${NC}" >&2
  exit 1
fi

# Stop existing instance (best-effort)
if command -v pkill >/dev/null 2>&1; then
  pkill -f "node.*$DIR/panel/server.js" 2>/dev/null || true
fi

echo -e "${CYAN}zeroxeen${NC} ${DIM}(panel)${NC}"
echo -e "  ${GREEN}●${NC} starting  ${DIM}port ${PANEL_PORT}${NC}"
echo -e "  ${DIM}log: $DIR/logs/panel.log${NC}"

# Foreground by default; pass --background to daemonize
if [ "${1:-}" = "--background" ] || [ "${1:-}" = "-d" ]; then
  nohup node $NODE_OPTIONS "$SERVER_JS" > "$DIR/logs/panel.log" 2>&1 &
  PID=$!
  echo -e "  ${GREEN}✓${NC} running   ${DIM}pid $PID${NC}"
  echo -e "  ${DIM}buka: http://127.0.0.1:${PANEL_PORT}${NC}"
  exit 0
fi

exec node $NODE_OPTIONS "$SERVER_JS"
