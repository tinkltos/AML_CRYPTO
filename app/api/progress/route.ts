import { NextRequest, NextResponse } from "next/server";
import { getAllProgress, upsertProgress } from "@/lib/db";

export async function GET() {
  const rows = getAllProgress();
  return NextResponse.json({ progress: rows });
}

export async function POST(request: NextRequest) {
  let body: { lessonId?: string; status?: string; score?: number | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { lessonId, status, score } = body;
  if (!lessonId || typeof lessonId !== "string") {
    return NextResponse.json({ error: "lessonId is required" }, { status: 400 });
  }
  if (status !== "in_progress" && status !== "done") {
    return NextResponse.json({ error: "status must be 'in_progress' or 'done'" }, { status: 400 });
  }
  if (score !== undefined && score !== null && (typeof score !== "number" || score < 0 || score > 100)) {
    return NextResponse.json({ error: "score must be a number 0-100" }, { status: 400 });
  }

  const row = upsertProgress(lessonId, status, score);
  return NextResponse.json({ progress: row });
}