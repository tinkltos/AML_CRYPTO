#!/usr/bin/env bash
# Запуск платформи одним натиском: сервер (бэк+фронт) + опційно відкриття в браузері.
# Використання: ./start.sh [--open]
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-3000}"
mkdir -p logs

if lsof -ti ":$PORT" >/dev/null 2>&1; then
  echo "Сервер уже працює на порту $PORT"
else
  if [ ! -d .next ]; then
    echo "Збірка (перший запуск)…"; npm run build
  fi
  nohup npm run serve > logs/serve.log 2>&1 < /dev/null &
  echo "PID=$!"
  for i in $(seq 1 30); do
    sleep 1
    if curl -s -o /dev/null "http://localhost:$PORT/login"; then break; fi
  done
fi

echo "Готово: http://localhost:$PORT"
if command -v /Applications/Tailscale.app/Contents/MacOS/Tailscale >/dev/null 2>&1; then
  TS_IP=$(/Applications/Tailscale.app/Contents/MacOS/Tailscale ip -4 2>/dev/null || true)
  [ -n "$TS_IP" ] && echo "Tailscale: http://$TS_IP:$PORT"
fi

if [ "${1:-}" = "--open" ]; then
  open "http://localhost:$PORT"
fi