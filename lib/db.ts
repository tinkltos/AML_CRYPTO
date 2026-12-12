import fs from "fs";
import path from "path";
import Database from "better-sqlite3";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "progress.db");

export type ProgressRow = {
  lesson_id: string;
  status: "in_progress" | "done";
  score: number | null;
  updated_at: string;
};

let db: Database.Database | undefined;

function getDb(): Database.Database {
  if (!db) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    db = new Database(DB_PATH);
    db.exec(`
      CREATE TABLE IF NOT EXISTS progress (
        lesson_id  TEXT PRIMARY KEY,
        status     TEXT NOT NULL DEFAULT 'in_progress',
        score      INTEGER,
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
  }
  return db;
}

export function getAllProgress(): ProgressRow[] {
  return getDb()
    .prepare("SELECT lesson_id, status, score, updated_at FROM progress ORDER BY updated_at DESC")
    .all() as ProgressRow[];
}

export function upsertProgress(lessonId: string, status: "in_progress" | "done", score?: number | null): ProgressRow {
  const database = getDb();
  database
    .prepare(
      `INSERT INTO progress (lesson_id, status, score, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(lesson_id) DO UPDATE SET
         status = excluded.status,
         score = COALESCE(excluded.score, progress.score),
         updated_at = excluded.updated_at`
    )
    .run(lessonId, status, score ?? null);
  return getDb()
    .prepare("SELECT lesson_id, status, score, updated_at FROM progress WHERE lesson_id = ?")
    .get(lessonId) as ProgressRow;
}