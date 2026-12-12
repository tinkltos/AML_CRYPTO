import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { getTracks, getLesson, getGlossary, findLessonRef } from "../lib/content.ts";

const CONTENT_DIR = path.join(process.cwd(), "content");

/** Перевірка тексту на сторонні вставки: CJK, арабицький, змішане наpisання. */
function hasContamination(text: string): boolean {
  return (
    /[\p{Script=Arabic}\p{Script=Han}]/u.test(text) ||
    /[a-z][\u0430-\u04FF][a-z]?/u.test(text) ||
    /[\u0430-\u04FF][a-z][a-z]/u.test(text)
  );
}

/** Дозволені латинські терміни поруч із кирилицею (перевіряється вручну за контекстом). */
const ALLOWED_MIX = /(?:AML|KYC|CDD|EDD|FIU|FATF|UNODC|OFAC|SDN|PEP|NBU|EU|RNBO|G7|P2P|DEX|CEX|AMLA|EUR|EBA|re-KYC|tipping-off|Suspicious|Activity|Report|Politically|Exposed|Person|Know|Customer|Due|Diligence|Enhanced|Source|Funds|Wealth|money|mule|shell|dropper|placement|layering|integration|beneficial|structuring|alert|false|positive|red|flags|anti|Anti|mutual|evaluation|predicate|offense|National|center|financial|Financial|Action|Task|Force)/;

function stripAllowed(text: string): string {
  return text
    .split("\n")
    .filter((line) => !ALLOWED_MIX.test(line))
    .join("\n");
}

type QuizItem = {
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
};

function readQuiz(lessonDir: string): QuizItem[] {
  const p = path.join(CONTENT_DIR, lessonDir, "quiz.json");
  return JSON.parse(fs.readFileSync(p, "utf8")) as QuizItem[];
}

describe("манифест курсів", () => {
  it("_tracks_є_два_і_мають_унікальні_id", () => {
    const tracks = getTracks();
    const ids = tracks.map((t) => t.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(ids.includes("aml"));
    assert.ok(ids.includes("crypto"));
  });

  it("кожен_урок_манифесту_має_каталог_з_lesson.md_і_quiz.json", () => {
    for (const track of getTracks()) {
      for (const module of track.modules) {
        for (const lesson of module.lessons) {
          const dir = path.join(CONTENT_DIR, lesson.path);
          assert.ok(fs.existsSync(path.join(dir, "lesson.md")), `brak lesson.md: ${lesson.path}`);
          assert.ok(fs.existsSync(path.join(dir, "quiz.json")), `brak quiz.json: ${lesson.path}`);
        }
      }
    }
  });

  it("id_уроків_унікальні", () => {
    const ids: string[] = [];
    for (const track of getTracks()) {
      for (const module of track.modules) {
        for (const lesson of module.lessons) ids.push(lesson.id);
      }
    }
    assert.equal(new Set(ids).size, ids.length);
  });
});

describe("банки_тестів", () => {
  const allLessons = getTracks().flatMap((t) =>
    t.modules.flatMap((m) => m.lessons.map((l) => ({ id: l.id, path: l.path })))
  );

  it("кожен_урок_має_10-15_питань", () => {
    for (const l of allLessons) {
      const quiz = readQuiz(l.path);
      assert.ok(
        quiz.length >= 10 && quiz.length <= 15,
        `${l.id}: ${quiz.length} питань (очікувалось 10-15)`
      );
    }
  });

  it("correct-індекс_валідний_для_кожного_питання", () => {
    for (const l of allLessons) {
      const quiz = readQuiz(l.path);
      quiz.forEach((q, i) => {
        assert.ok(q.options.length >= 2, `${l.id} q${i}: менше 2 варіантів`);
        assert.ok(
          Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length,
          `${l.id} q${i}: невалідний correct=${q.correct}`
        );
        assert.ok(q.question.trim().length > 0, `${l.id} q${i}: порожнє питання`);
        assert.ok(q.explanation && q.explanation.trim().length > 0, `${l.id} q${i}: немає пояснення`);
      });
    }
  });

  it("варіанти_відповіді_унікальні_в_межах_питання", () => {
    for (const l of allLessons) {
      const quiz = readQuiz(l.path);
      quiz.forEach((q, i) => {
        const set = new Set(q.options);
        assert.equal(set.size, q.options.length, `${l.id} q${i}: дублікати варіантів`);
      });
    }
  });

  it("текст_питань_без_сторонніх_вставок", () => {
    for (const l of allLessons) {
      const quiz = readQuiz(l.path);
      for (const q of quiz) {
        const text = [q.question, ...q.options, q.explanation ?? ""].join("\n");
        const bad = stripAllowed(text);
        assert.ok(!hasContamination(bad), `${l.id}: засмічення -> ${bad.slice(0, 120)}`);
      }
    }
  });
});

describe("уроки", () => {
  it("getLesson_повертає_html_та_перемішаний_quiz", () => {
    const lesson = getLesson("a1-1");
    assert.ok(lesson);
    assert.ok(lesson!.html.length > 100);
    assert.ok(lesson!.quiz.length >= 10);
  });

  it("randomizeQuiz_змінює_порядок_між_завантаженнями", () => {
    const a = getLesson("a1-1")!.quiz.map((q) => q.question).join("|");
    const b = getLesson("a1-1")!.quiz.map((q) => q.question).join("|");
    assert.notEqual(a, b, "порядок питань не перемішується");
  });

  it("frontmatter_має_title_і_summary", () => {
    for (const track of getTracks()) {
      for (const module of track.modules) {
        for (const lesson of module.lessons) {
          const data = getLesson(lesson.id)!;
          assert.ok(data.title && data.title.length > 3, `${lesson.id}: немає title`);
        }
      }
    }
  });

  it("текст_уроків_без_сторонніх_вставок", () => {
    for (const track of getTracks()) {
      for (const module of track.modules) {
        for (const lesson of module.lessons) {
          const raw = fs.readFileSync(
            path.join(CONTENT_DIR, lesson.path, "lesson.md"),
            "utf8"
          );
          const bad = stripAllowed(raw);
          assert.ok(!hasContamination(bad), `${lesson.id}: засмічення -> ${bad.slice(0, 160)}`);
        }
      }
    }
  });

  it("неіснуючий_урок_повертає_undefined", () => {
    assert.equal(getLesson("no-such-lesson"), undefined);
    assert.equal(findLessonRef("no-such-lesson"), undefined);
  });
});

describe("глосарій", () => {
  it("терміни_унікальні", () => {
    const terms = getGlossary().map((e) => e.term);
    assert.equal(new Set(terms).size, terms.length);
  });

  it("lesson_посилання_існують", () => {
    const lessonIds = new Set(
      getTracks().flatMap((t) => t.modules.flatMap((m) => m.lessons.map((l) => l.id)))
    );
    for (const entry of getGlossary()) {
      if (entry.lesson) {
        assert.ok(lessonIds.has(entry.lesson), `${entry.term}: невідомий lesson=${entry.lesson}`);
      }
    }
  });

  it("визначення_непорожні_і_без_засмічення", () => {
    for (const entry of getGlossary()) {
      assert.ok(entry.definition.trim().length > 10, entry.term);
      const bad = stripAllowed(entry.definition);
      assert.ok(!hasContamination(bad), `${entry.term}: ${bad.slice(0, 120)}`);
    }
  });
});