"use client";

import { useState } from "react";
import type { QuizItem } from "@/lib/content";

type Props = {
  lessonId: string;
  items: QuizItem[];
};

export default function Quiz({ lessonId, items }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => items.map(() => null)
  );
  const [checked, setChecked] = useState(false);

  const answeredCount = answers.filter((a) => a !== null).length;
  const correctCount = answers.filter(
    (a, i) => a !== null && a === items[i].correct
  ).length;
  const score =
    answeredCount > 0 ? Math.round((correctCount / items.length) * 100) : 0;
  const allAnswered = answeredCount === items.length;

  function select(questionIndex: number, optionIndex: number) {
    if (checked) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  }

  async function check() {
    setChecked(true);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, status: "done", score }),
      });
    } catch {
      // прогрес не критичний для перевірки
    }
  }

  return (
    <div className="space-y-5">
      {items.map((item, qIndex) => {
        const selected = answers[qIndex];
        return (
          <fieldset
            key={qIndex}
            className="rounded-xl border border-slate-200 bg-white p-5"
          >
            <legend className="sr-only">Питання {qIndex + 1}</legend>
            <p className="font-medium text-slate-900">
              {qIndex + 1}. {item.question}
            </p>
            <div className="mt-3 space-y-2">
              {item.options.map((option, oIndex) => {
                const isSelected = selected === oIndex;
                const isCorrect = oIndex === item.correct;
                let cls =
                  "border-slate-200 bg-white hover:border-indigo-300 text-slate-700";
                if (checked && isSelected && isCorrect)
                  cls = "border-emerald-400 bg-emerald-50 text-emerald-800";
                else if (checked && isSelected && !isCorrect)
                  cls = "border-rose-400 bg-rose-50 text-rose-800";
                else if (checked && isCorrect)
                  cls = "border-emerald-300 bg-emerald-50/50 text-emerald-700";
                return (
                  <label
                    key={oIndex}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 text-sm transition ${cls} ${
                      checked ? "cursor-default" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${qIndex}`}
                      className="accent-indigo-600"
                      checked={isSelected}
                      disabled={checked}
                      onChange={() => select(qIndex, oIndex)}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {checked && item.explanation && (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                <strong>Пояснення:</strong> {item.explanation}
              </p>
            )}
          </fieldset>
        );
      })}

      {!checked ? (
        <button
          type="button"
          onClick={check}
          disabled={!allAnswered}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {allAnswered
            ? "Перевірити відповіді"
            : `Відповідайте: ${answeredCount}/${items.length}`}
        </button>
      ) : (
        <div
          className={`rounded-xl p-4 text-sm font-medium ${
            score >= 80
              ? "bg-emerald-50 text-emerald-800"
              : "bg-amber-50 text-amber-800"
          }`}
          role="status"
        >
          {score >= 80
            ? `Чудово! ${correctCount} з ${items.length} — ${score}%. Урок зараховано.`
            : `Результат: ${correctCount} з ${items.length} (${score}%). Рекомендація: перечитайте урок і спробуйте ще раз.`}
        </div>
      )}
    </div>
  );
}