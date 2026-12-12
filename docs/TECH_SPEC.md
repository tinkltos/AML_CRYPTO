# Технічна специфікація (варіант B, особисте MVP)

> Версія: 1.1 — 12.12.2026. Рішення щодо БД: SQLite (для MVP; міграція на
> PostgreSQL відкладена — див. PLATFORM_SPEC §5).
> Уся документація та реалізація — виключно українською мовою.

---

## 1. Архітектура

```
curs_AML/
├── docs/                  # документація (ця папка)
├── content/               # навчальний контент (markdown + json), джерело істини
├── data/                  # SQLite (progress.db) — у .gitignore
├── app/                   # Next.js App Router (сторінки + API routes)
├── components/            # UI-компоненти
├── lib/                   # доступ до контенту та БД
└── public/                # статика (зображення, pdf)
```

- **Підхід content-driven**: увесь навчальний контент — файли в `content/`
  (markdown + json). Додаток читає їх під час build/runtime; БД зберігає
  лише прогрес і результати тестів. Контент версіонується в git.
- **Один користувач**: автентифікації немає.

## 2. Стек

| Рівень | Технологія |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| UI | React + Tailwind CSS |
| Markdown | gray-matter (frontmatter) + marked (рендеринг) |
| БД | SQLite через better-sqlite3, файл `data/progress.db` |
| Мова UI | українська |

## 3. Формат контенту (контракт)

### 3.1 Маніфест курсів — `content/courses.json`

```json
{
  "tracks": [
    {
      "id": "aml",
      "title": "AML: боротьба з відмиванням грошей",
      "modules": [
        {
          "id": "a1",
          "title": "Модуль A1. Основи",
          "lessons": [
            { "id": "a1-1", "title": "Що таке відмивання грошей", "path": "aml/a1/lesson-a1-1" }
          ]
        }
      ]
    }
  ]
}
```

- `path` — папка уроку відносно `content/` (без розширення).
- Порядок модулів/уроків = порядок в масиві.

### 3.2 Урок — `content/<path>/lesson.md`

```markdown
---
title: Що таке відмивання грошей
summary: Простими словами про три стадії відмивання
order: 1
---

Текст уроку...
```

Вимоги до контенту: українська мова, прості формулювання, кожен термін
пояснюється при першому входженні, посилання на джерела в секції «Джерела»
в кінці.

### 3.3 Тест уроку — `content/<path>/quiz.json`

```json
[
  {
    "question": "Яка стадія відмивання означає внесення готівки в банківську систему?",
    "options": ["Розшарування", "Розміщення", "Інтеграція"],
    "correct": 1,
    "explanation": "Розміщення (placement) — перша стадія: готівка потрапляє у фінансову систему."
  }
]
```

### 3.4 Глосарій — `content/glossary.json`

```json
[
  { "term": "Фінансовий моніторинг", "definition": "...", "lesson": "a1-1" }
]
```

## 4. База даних (SQLite)

```sql
CREATE TABLE IF NOT EXISTS progress (
  lesson_id  TEXT PRIMARY KEY,
  status     TEXT NOT NULL DEFAULT 'in_progress',  -- in_progress | done
  score      INTEGER,                              -- % за тестом, NULL якщо не пройдено
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```

## 5. API (route handlers)

| Метод | Шлях | Призначення |
|---|---|---|
| GET | `/api/progress` | увесь прогрес (json) |
| POST | `/api/progress` | `{lessonId, status, score}` — upsert |

## 6. Сторінки

| Шлях | Опис |
|---|---|
| `/` | Головна: два треки, загальний прогрес, посилання на модулі |
| `/track/[trackId]` | Трек: список модулів та уроків зі статусами |
| `/lesson/[lessonId]` | Урок: контент + тест + кнопка «Завершити урок» |
| `/glossary` | Глосарій з пошуком за рядком |

## 7. Запуск

```bash
npm install
npm run dev        # http://localhost:3000
```

## 8. Поза межами (MVP)

- Автентифікація, монетизація, сертифікати, спільнота.
- Симулятори транзакцій, графи, флешкартки з інтервальним повторенням — V1+.
- Мобільна оптимізація далі базової адаптивності.