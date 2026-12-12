#!/usr/bin/env bash
# Оновлення на другому Маці: git pull → нові залежності → пересбір →
# перезапуск сервера (і опційно десктоп-апки).
# Використання: ./update.sh [--desktop]
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-3000}"

echo "== git pull =="
git pull --ff-only

echo "== npm install =="
npm install --no-audit --no-fund

# зупиняємо поточний сервер (наш process з logs/serve.pid або той, що на порту)
PID=""
[ -f logs/serve.pid ] && PID=$(cat logs/serve.pid 2>/dev/null || true)
if [ -z "$PID" ]; then
  PID=$(lsof -ti ":$PORT" 2>/dev/null || true)
fi
if [ -n "$PID" ]; then
  echo "== зупиняю сервер (PID=$PID) =="
  kill "$PID" 2>/dev/null || true
  sleep 1
fi
rm -f logs/serve.pid

echo "== пересбір і перезапуск =="
rm -rf .next
./start.sh "$@"