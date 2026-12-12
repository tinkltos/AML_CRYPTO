import Link from "next/link";
import { getTracks, countLessons, pluralUA } from "@/lib/content";
import { getAllProgress } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const tracks = getTracks();
  const { total } = countLessons();
  const progress = getAllProgress();
  const done = progress.filter((p) => p.status === "done").length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold text-slate-900">
          Навчальна платформа
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Два напрями: протидія відмиванню грошей (AML) та відстеження
          криптовалютних транзакцій. Українською, простими словами, з тестами
          для самоперевірки.
        </p>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Загальний прогрес</h2>
          <span className="text-sm text-slate-500">
            {done} з {pluralUA(total, "урок", "уроки", "уроків")}
          </span>
        </div>
        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-indigo-600 transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        {tracks.map((track) => {
          const lessons = track.modules.flatMap((m) => m.lessons);
          const doneInTrack = progress.filter(
            (p) => p.status === "done" && lessons.some((l) => l.id === p.lesson_id)
          ).length;
          return (
            <Link
              key={track.id}
              href={`/track/${track.id}`}
              className="group rounded-xl border border-slate-200 bg-white p-6 transition hover:border-indigo-300 hover:shadow-sm"
            >
              <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600">
                {track.title}
              </h2>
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

      <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>Застереження:</strong> матеріали присвячені виключно
        протидії легалізації злочинних доходів. Наведені механики описуються
        для того, щоб їх розпізнавати, а не використовувати.
      </section>
    </div>
  );
}