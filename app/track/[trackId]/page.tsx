import Link from "next/link";
import { notFound } from "next/navigation";
import { getTrack } from "@/lib/content";
import { getAllProgress } from "@/lib/db";

export const dynamic = "force-dynamic";

const STATUS_LABEL: Record<string, { text: string; cls: string }> = {
  done: { text: "Пройдено", cls: "bg-emerald-100 text-emerald-700" },
  in_progress: { text: "В роботі", cls: "bg-amber-100 text-amber-700" },
};

export default async function TrackPage({
  params,
}: {
  params: Promise<{ trackId: string }>;
}) {
  const { trackId } = await params;
  const track = getTrack(trackId);
  if (!track) notFound();

  const progress = getAllProgress();
  const statusByLesson = new Map(progress.map((p) => [p.lesson_id, p]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{track.title}</h1>
        {track.description && (
          <p className="mt-1 text-slate-600">{track.description}</p>
        )}
      </div>

      {track.modules.map((module) => (
        <section
          key={module.id}
          className="rounded-xl border border-slate-200 bg-white"
        >
          <h2 className="border-b border-slate-100 px-5 py-3 font-semibold text-slate-900">
            {module.title}
          </h2>
          {module.lessons.length === 0 ? (
            <p className="px-5 py-4 text-sm text-slate-400">
              Уроки цього модуля ще готуються.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {module.lessons.map((lesson, index) => {
                const p = statusByLesson.get(lesson.id);
                const status = p ? STATUS_LABEL[p.status] : undefined;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/lesson/${lesson.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-500">
                          {index + 1}
                        </span>
                        <span className="font-medium text-slate-800">
                          {lesson.title}
                        </span>
                      </span>
                      {status ? (
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${status.cls}`}
                        >
                          {status.text}
                          {p && p.score !== null ? ` · ${p.score}%` : ""}
                        </span>
                      ) : (
                        <span className="shrink-0 text-xs text-slate-400">
                          Не пройдено
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}