"use client";

import { useState } from "react";

export default function MarkDoneButton({ lessonId }: { lessonId: string }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  async function markDone() {
    setBusy(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, status: "done" }),
      });
      if (res.ok) setSaved(true);
    } finally {
      setBusy(false);
    }
  }

  if (saved) {
    return (
      <span className="text-sm font-medium text-emerald-600">
        ✓ Урок позначено як пройдений
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={markDone}
      disabled={busy}
      className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-indigo-400 hover:text-indigo-600 disabled:opacity-50"
    >
      {busy ? "Зберігаю…" : "Позначити урок пройденим"}
    </button>
  );
}