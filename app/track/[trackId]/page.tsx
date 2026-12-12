import Link from "next/link";
import { notFound } from "next/navigation";
import { getTrack } from "@/lib/content";
import { getAllProgress } from "@/lib/db";
import Gauge from "@/components/Gauge";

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
  const lessons = track.modules.flatMap((m) => m.lessons);
  const doneInTrack = progress.filter(
    (p) => p.status === "done" && lessons.some((l) => l.id === p.lesson_id)
  ).length;
  const trackPercent =
    lessons.length > 0 ? Math.round((doneInTrack / lessons.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <nav aria-label="Хлібні крихти" className="mb-2 text-sm text-slate-500">
            <Link href="/" className="hover:text-violet-600">
              Головна
            </Link>
          </nav>
          <h1 className="text-2xl font-bold text-slate-900">{track.title}</h1>
          {track.description && (
            <p className="mt-1 max-w-2xl text-slate-600">{track.description}</p>
          )}
        </div>
        <Gauge percent={trackPercent} label={`${track.title}: ${trackPercent}%`} />
      </div>

      {track.modules.map((module) => (
        <section
          key={module.id}
          className="rounded-2xl border border-violet-100 bg-white shadow-sm"
        >
          <h2 className="border-b border-violet-50 px-5 py-3 font-semibold text-slate-900">
            {module.title}
          </h2>
          {module.lessons.length === 0 ? (
            <p className="px-5 py-4 text-sm text-slate-400">
              Уроки цього модуля ще готуються.
            </p>
          ) : (
            <ul className="divide-y divide-violet-50">
              {module.lessons.map((lesson, index) => {
                const p = statusByLesson.get(lesson.id);
                const status = p ? STATUS_LABEL[p.status] : undefined;
                return (
                  <li key={lesson.id}>
                    <Link
                      href={`/lesson/${lesson.id}`}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 transition hover:bg-violet-50/50"
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                            p?.status === "done"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-violet-100 text-violet-700"
                          }`}
                        >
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