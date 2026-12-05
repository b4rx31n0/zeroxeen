#!/usr/bin/env bash
set -e
echo "Menghentikan zeroxeen..."
pkill -f "node.*/panel/start.js" 2>/dev/null || true
pkill -f "node.*/panel/server.js" 2>/dev/null || true
pkill -f "cloudflared tunnel --url" 2>/dev/null || true
pkill -f "sshd -p" 2>/dev/null || true
pkill -f "tools/upload-server.js" 2>/dev/null || true
pkill -f "tools/landing-server.js" 2>/dev/null || true
echo "Selesai. (Kalau masih ada, cek: ps -A | grep node)"
