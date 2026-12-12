import Link from "next/link";
import { notFound } from "next/navigation";
import { getLesson, findLessonRef } from "@/lib/content";
import Quiz from "@/components/Quiz";
import MarkDoneButton from "@/components/MarkDoneButton";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!lesson) notFound();
  const ref = findLessonRef(lessonId)!;

  return (
    <article className="space-y-8">
      <nav className="text-sm text-slate-500">
        <Link href={`/track/${ref.track.id}`} className="hover:text-indigo-600">
          {ref.track.title}
        </Link>
        <span className="mx-2">/</span>
        <span>{ref.module.title}</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold text-slate-900">{lesson.title}</h1>
        {lesson.summary && (
          <p className="mt-2 text-slate-600">{lesson.summary}</p>
        )}
      </header>

      <div
        className="prose-lesson rounded-xl border border-slate-200 bg-white p-6"
        dangerouslySetInnerHTML={{ __html: lesson.html }}
      />

      {lesson.quiz.length > 0 && (
        <section aria-labelledby="quiz-heading">
          <h2 id="quiz-heading" className="mb-3 text-xl font-bold text-slate-900">
            Перевір себе
          </h2>
          <Quiz lessonId={lesson.id} items={lesson.quiz} />
        </section>
      )}

      <div className="flex items-center justify-between border-t border-slate-200 pt-5">
        <MarkDoneButton lessonId={lesson.id} />
        <Link
          href={`/track/${ref.track.id}`}
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          ← Назад до модуля
        </Link>
      </div>
    </article>
  );
}