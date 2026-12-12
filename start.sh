#!/usr/bin/env bash
# Запуск платформи однією командою після клону:
# залежності → пароль → сервер (бэк+фронт) → опційно браузер/десктоп-апка.
# Використання: ./start.sh [--open] [--desktop]
#   --open     відкрити браузер
#   --desktop  зібрати (якщо треба) і запустити Tauri-апку
set -euo pipefail
cd "$(dirname "$0")"

PORT="${PORT:-3000}"
mkdir -p logs

OPEN_BROWSER=0
DESKTOP=0
for arg in "$@"; do
  case "$arg" in
    --open) OPEN_BROWSER=1 ;;
    --desktop) DESKTOP=1 ;;
  esac
done

# Залежності після свіжого клону
if [ ! -d node_modules ]; then
  echo "Встановлення залежностей (npm install)…"
  npm install
fi

# Пароль після свіжого клону (.env.local не в git)
if [ ! -f .env.local ]; then
  PASS=$((RANDOM % 9000 + 1000))
  echo "AUTH_PASSWORD=$PASS" > .env.local
  echo "Створено .env.local — пароль від апки: $PASS (запиши собі)"
fi

# Сервер
if lsof -ti ":$PORT" >/dev/null 2>&1; then
  echo "Сервер уже працює на порту $PORT"
else
  if [ ! -d .next ]; then
    echo "Збірка (перший запуск)…"; npm run build
  fi
  nohup npm run serve > logs/serve.log 2>&1 < /dev/null &
  echo $! > logs/serve.pid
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

if [ "$OPEN_BROWSER" = 1 ]; then
  open "http://localhost:$PORT"
fi

# Десктоп-апка (потрібен Rust: brew install rust)
if [ "$DESKTOP" = 1 ]; then
  APP="tauri-app/target/release/bundle/macos/AML Tracker.app"
  BIN="$APP/Contents/MacOS/aml-tracker"
  # перебілд, якщо апки немає або вихідники tauri-апки новіші за бінарник
  STALE=1
  if [ -x "$BIN" ] && [ -z "$(find tauri-app/src tauri-app/Cargo.toml tauri-app/Cargo.lock tauri-app/tauri.conf.json tauri-app/capabilities tauri-app/icons -newer "$BIN" 2>/dev/null | head -1)" ]; then
    STALE=0
  fi
  if [ "$STALE" = 1 ]; then
    if ! command -v cargo >/dev/null 2>&1; then
      echo "Для десктоп-апки потрібен Rust: brew install rust"; exit 1
    fi
    echo "Збірка десктоп-апки (перший раз ~хвилини)…"; (cd tauri-app && npx @tauri-apps/cli build --bundles app)
  fi
  open "$APP"
fi

exit 0