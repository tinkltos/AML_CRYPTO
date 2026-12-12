"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { GlossaryEntry } from "@/lib/content";

export default function GlossarySearch({
  entries,
}: {
  entries: GlossaryEntry[];
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.term.toLowerCase().includes(q) ||
        e.definition.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Пошук терміну…"
        aria-label="Пошук терміну"
        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
      />

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-400">
          Нічого не знайдено. Спробуйте інший запит.
        </p>
      ) : (
        <ul className="space-y-3">
          {filtered.map((entry) => (
            <li
              key={entry.term}
              className="rounded-2xl border border-violet-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-semibold text-slate-900">{entry.term}</h2>
                {entry.lesson && (
                  <Link
                    href={`/lesson/${entry.lesson}`}
                    className="shrink-0 text-xs font-medium text-violet-600 hover:text-violet-800"
                  >
                    до уроку →
                  </Link>
                )}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                {entry.definition}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}