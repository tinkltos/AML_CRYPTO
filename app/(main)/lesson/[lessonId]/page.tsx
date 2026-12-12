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
      <nav aria-label="Хлібні крихти" className="text-sm text-slate-500">
        <Link
          href={`/track/${ref.track.id}`}
          className="hover:text-violet-600"
        >
          {ref.track.title}
        </Link>
        <span className="mx-2">/</span>
        <span>{ref.module.title}</span>
      </nav>

      <header>
        <h1 className="text-3xl font-bold text-slate-900">{lesson.title}</h1>
        {lesson.summary && (
          <p className="mt-2 max-w-2xl text-slate-600">{lesson.summary}</p>
        )}
      </header>

      <div
        className="prose-lesson rounded-2xl border border-violet-100 bg-white p-6 shadow-sm"
        dangerouslySetInnerHTML={{ __html: lesson.html }}
      />

      {lesson.quiz.length > 0 && (
        <section aria-labelledby="quiz-heading">
          <h2
            id="quiz-heading"
            className="mb-3 text-xl font-bold text-slate-900"
          >
            Перевір себе
          </h2>
          <p className="mb-4 text-sm text-slate-500">
            {lesson.quiz.length} питань · порядок питань і варіантів
            випадковий · для зарахування потрібно щонайменше 80%.
          </p>
          <Quiz lessonId={lesson.id} items={lesson.quiz} />
        </section>
      )}

      <div className="flex items-center justify-between border-t border-violet-100 pt-5">
        <MarkDoneButton lessonId={lesson.id} />
        <Link
          href={`/track/${ref.track.id}`}
          className="text-sm font-medium text-violet-600 hover:text-violet-800"
        >
          ← Назад до модуля
        </Link>
      </div>
    </article>
  );
}