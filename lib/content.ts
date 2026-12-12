import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { marked } from "marked";

const CONTENT_DIR = path.join(process.cwd(), "content");

export type QuizItem = {
  question: string;
  options: string[];
  correct: number;
  explanation?: string;
};

export type LessonRef = {
  id: string;
  title: string;
  path: string;
};

export type Module = {
  id: string;
  title: string;
  lessons: LessonRef[];
};

export type Track = {
  id: string;
  title: string;
  description?: string;
  modules: Module[];
};

export type GlossaryEntry = {
  term: string;
  definition: string;
  lesson?: string;
};

export type LessonData = {
  id: string;
  title: string;
  summary?: string;
  html: string;
  quiz: QuizItem[];
};

function readJson<T>(relPath: string): T {
  const full = path.join(CONTENT_DIR, relPath);
  return JSON.parse(fs.readFileSync(full, "utf-8")) as T;
}

export function getTracks(): Track[] {
  const data = readJson<{ tracks: Track[] }>("courses.json");
  return data.tracks;
}

export function getTrack(trackId: string): Track | undefined {
  return getTracks().find((t) => t.id === trackId);
}

export function findLessonRef(lessonId: string): { track: Track; module: Module; lesson: LessonRef } | undefined {
  for (const track of getTracks()) {
    for (const module of track.modules) {
      const lesson = module.lessons.find((l) => l.id === lessonId);
      if (lesson) return { track, module, lesson };
    }
  }
  return undefined;
}

export function getLesson(lessonId: string): LessonData | undefined {
  const ref = findLessonRef(lessonId);
  if (!ref) return undefined;

  const lessonDir = path.join(CONTENT_DIR, ref.lesson.path);
  const raw = fs.readFileSync(path.join(lessonDir, "lesson.md"), "utf-8");
  const { data, content } = matter(raw);

  let quiz: QuizItem[] = [];
  const quizPath = path.join(lessonDir, "quiz.json");
  if (fs.existsSync(quizPath)) {
    try {
      const bank = JSON.parse(fs.readFileSync(quizPath, "utf-8")) as QuizItem[];
      quiz = randomizeQuiz(bank);
    } catch {
      quiz = [];
    }
  }

  return {
    id: lessonId,
    title: (data.title as string) ?? ref.lesson.title,
    summary: (data.summary as string) ?? undefined,
    html: marked.parse(content) as string,
    quiz,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Перемішує порядок питань і варіантів відповіді (щоб повторні спроби відрізнялись). */
function randomizeQuiz(bank: QuizItem[]): QuizItem[] {
  return shuffle(bank).map((q) => {
    const order = shuffle(q.options.map((_, i) => i));
    return {
      ...q,
      options: order.map((i) => q.options[i]),
      correct: order.indexOf(q.correct),
    };
  });
}

export function getGlossary(): GlossaryEntry[] {
  return readJson<GlossaryEntry[]>("glossary.json");
}

export function countLessons(): { total: number } {
  let total = 0;
  for (const track of getTracks()) {
    for (const module of track.modules) total += module.lessons.length;
  }
  return { total };
}

/** Українська форма слова для числа: pluralUA(3, "модуль", "модулі", "модулів") → "3 модулі" */
export function pluralUA(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  let word: string;
  if (mod10 === 1 && mod100 !== 11) word = one;
  else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) word = few;
  else word = many;
  return `${n} ${word}`;
}