import Link from "next/link";
import { getTracks, countLessons, pluralUA, getGlossary } from "@/lib/content";
import { getAllProgress } from "@/lib/db";
import Gauge from "@/components/Gauge";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const tracks = getTracks();
  const { total } = countLessons();
  const glossaryCount = getGlossary().length;
  const progress = getAllProgress();
  const done = progress.filter((p) => p.status === "done").length;
  const scores = progress
    .map((p) => p.score)
    .filter((s): s is number => s !== null && s !== undefined);
  const avgScore =
    scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  const tiles = [
    { label: "Уроків усього", value: String(total), gauge: null as number | null },
    { label: "Пройдено", value: String(done), gauge: percent },
    {
      label: "Середній бал",
      value: scores.length > 0 ? `${avgScore}%` : "—",
      gauge: scores.length > 0 ? avgScore : null,
    },
    { label: "Термінів у глосарії", value: String(glossaryCount), gauge: null },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold text-slate-900">
          Вітаємо у навчальному просторі
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Два напрями: протидія відмиванню грошей (AML) та відстеження
          криптовалютних транзакцій. Українською, простими словами, з тестами
          для самоперевірки.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Статистика навчання">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="flex items-center justify-between rounded-2xl border border-violet-100 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="text-2xl font-bold text-slate-900">{tile.value}</p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                {tile.label}
              </p>
            </div>
            {tile.gauge !== null ? (
              <Gauge percent={tile.gauge} label={`${tile.label}: ${tile.gauge}%`} />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                ●
              </span>
            )}
          </div>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {tracks.map((track) => {
          const lessons = track.modules.flatMap((m) => m.lessons);
          const doneInTrack = progress.filter(
            (p) => p.status === "done" && lessons.some((l) => l.id === p.lesson_id)
          ).length;
          const trackPercent =
            lessons.length > 0
              ? Math.round((doneInTrack / lessons.length) * 100)
              : 0;
          return (
            <Link
              key={track.id}
              href={`/track/${track.id}`}
              className="group rounded-2xl border border-violet-100 bg-white p-6 shadow-sm transition hover:border-violet-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-violet-700">
                  {track.title}
                </h2>
                <Gauge percent={trackPercent} label={`${track.title}: ${trackPercent}%`} />
              </div>
              <p className="mt-2 text-sm text-slate-600">{track.description}</p>
              <p className="mt-4 text-xs font-medium text-slate-400">
                {pluralUA(track.modules.length, "модуль", "модулі", "модулів")} ·{" "}
                {pluralUA(lessons.length, "урок", "уроки", "уроків")} · пройдено{" "}
                {doneInTrack}
              </p>
            </Link>
          );
        })}
      </section>

      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Застереження:</strong> матеріали присвячені виключно
        протидії легалізації злочинних доходів. Наведені механики описуються
        для того, щоб їх розпізнавати, а не використовувати.
      </section>
    </div>
  );
}