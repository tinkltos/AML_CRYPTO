# curs_AML

Особиста навчальна платформа з двох напрямів:

1. **AML** — протидія відмиванню грошей.
2. **Crypto Tracking** — відстеження криптовалютних транзакцій.

Уся документація — у [`docs/`](./docs):

- [`docs/PLATFORM_SPEC.md`](./docs/PLATFORM_SPEC.md) — концепція, структура
  курсів, методика, обраний стек (варіант B), ухвалені рішення, дорожня карта.
- [`docs/TECH_SPEC.md`](./docs/TECH_SPEC.md) — технічна специфікація:
  архітектура, формат контенту, база даних, API, сторінки.

Ключові рішення: контент — **українською, простими словами**; платформа
особиста (самонавчання, без монетизації та сертифікатів); контент збирає
асистент/ШІ, власник лише вчиться.

## Запуск

Після клону — одна команда (саме встановить залежності, згенерує пароль,
зібре та підніме сервер):

```bash
git clone https://github.com/tinkltos/AML_CRYPTO.git
cd AML_CRYPTO && ./start.sh --open            # сервер + браузер
./start.sh --open --desktop                   # + десктоп-апка (Tauri)
```

Вже склонуваний репозиторій:

```bash
npm install
./start.sh          # сервер на http://localhost:3000 (+ Tailscale-URL якщо є)
./start.sh --open   # ще й відкрити браузер
```

Другий Мак (коли код оновили на першому):

```bash
./update.sh             # git pull → пересбір → перезапуск сервера
./update.sh --desktop   # + перебілд/запуск десктоп-апки
```

Розробка:

```bash
npm run dev        # http://localhost:3000 (також доступний з мережі/Tailscale)
npm test           # тести контенту, логіки та авторизації (node --test)
```

## Авторизація

Пароль задається в `.env.local` (файл не в git):

```
AUTH_PASSWORD=твій-пароль
```

Якщо змінна не задана — вхід вимкнено (зручно для чисто локальної розробки).
Сесія — httpOnly-cookie на 30 днів. Кнопка «Вийти» — у шапці.

## Десктоп-апка (Tauri, macOS)

Клієнт у `tauri-app/` — нативне вікно, що відкриває сервер. URL сервера:

1. запікається під час збірки змінною `AML_SERVER_URL` (CI);
2. або береться з оточення під час запуску;
3. інакше — `http://localhost:3000`.

Локальна збірка:

```bash
cd tauri-app
AML_SERVER_URL=http://localhost:3000 npx @tauri-apps/cli build
# результат: target/release/bundle/macos/*.app та bundle/dmg/*.dmg
```

## CI/CD через git

`.github/workflows/desktop.yml` збирає macOS-апку в GitHub Actions:

- пуш тегу `v*` (напр. `git tag v0.1.1 && git push origin v0.1.1`) →
  GitHub Release з `.dmg` та `latest.json` (маніфест для автооновлень);
- Actions → workflow dispatch → артефакт без релізу.

Перед першим релізом додай у repo:

- **Variables**: `AML_SERVER_URL` — адреса сервера (Tailscale або LAN,
  напр. `http://192.168.0.108:3000`);
- **Secrets**: `TAURI_PRIVATE_KEY` — вміст файла `~/.tauri/aml-tracker.key`
  (`pbcopy < ~/.tauri/aml-tracker.key`). Приватний ключ підписує оновлення;
  його втрата означає, що встановлені копії апки більше не оновлюватимуться.
  `TAURI_KEY_PASSWORD` — не потрібен (ключ без пароля).

## Автооновлення апки

Контент оновлюється автоматично — апка відкриває сервер. Для самої
оболонки (Tauri) вбудований Tauri Updater:

1. піднімай версію в `tauri-app/Cargo.toml` і `tauri-app/tauri.conf.json`
   (напр. `0.1.1`), закоміть;
2. `git tag v0.1.1 && git push origin v0.1.1 && git push`;
3. CI зібре, підпише і викладе в Release `latest.json` + артефакти;
4. апки на іншому Маці самі знайдуть оновлення при наступному запуску
   (ендпоінт: `github.com/tinkltos/AML_CRYPTO/releases/latest/download/latest.json`,
   перевірка підпису — публічний ключ у `tauri.conf.json`).

Приватний ключ оновлень: `~/.tauri/aml-tracker.key` — зроби резервну
копію (зашифруй/поклади в пароль-менеджер).