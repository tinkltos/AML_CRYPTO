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
  const [attempt, setAttempt] = useState(1);

  const answeredCount = answers.filter((a) => a !== null).length;
  const correctCount = answers.filter(
    (a, i) => a !== null && a === items[i].correct
  ).length;
  const wrongIndexes = answers
    .map((a, i) => (a !== null && a !== items[i].correct ? i : -1))
    .filter((i) => i !== -1);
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

  function retry() {
    setAnswers(items.map(() => null));
    setChecked(false);
    setAttempt((a) => a + 1);
  }

  return (
    <div key={attempt} className="space-y-5">
      {items.map((item, qIndex) => {
        const selected = answers[qIndex];
        const isWrong = checked && selected !== null && selected !== item.correct;
        return (
          <fieldset
            key={qIndex}
            className={`rounded-2xl border bg-white p-5 transition ${
              isWrong ? "border-rose-300" : "border-slate-200"
            }`}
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
                  "border-slate-200 bg-white hover:border-violet-300 text-slate-700";
                if (checked && isSelected && isCorrect)
                  cls = "border-emerald-400 bg-emerald-50 text-emerald-800";
                else if (checked && isSelected && !isCorrect)
                  cls = "border-rose-400 bg-rose-50 text-rose-800";
                else if (checked && isCorrect)
                  cls = "border-emerald-300 bg-emerald-50/50 text-emerald-700";
                return (
                  <label
                    key={oIndex}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-2.5 text-sm transition ${cls} ${
                      checked ? "cursor-default" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${qIndex}-${attempt}`}
                      className="accent-violet-600"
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
              <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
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
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {allAnswered
            ? "Перевірити відповіді"
            : `Відповідайте: ${answeredCount}/${items.length}`}
        </button>
      ) : (
        <div className="space-y-4">
          <div
            className={`rounded-2xl p-4 text-sm font-medium ${
              score >= 80
                ? "bg-emerald-50 text-emerald-800"
                : "bg-amber-50 text-amber-800"
            }`}
            role="status"
          >
            {score >= 80
              ? `Чудово! ${correctCount} з ${items.length} — ${score}%. Урок зараховано.`
              : `Результат: ${correctCount} з ${items.length} (${score}%). Перевірте зведення нижче та спробуйте ще раз.`}
          </div>

          {/* Зведення відповідей: що правильно, що ні */}
          <section
            aria-labelledby="summary-heading"
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h3
              id="summary-heading"
              className="mb-3 font-semibold text-slate-900"
            >
              Зведення відповідей
            </h3>
            <ul className="space-y-2">
              {items.map((item, i) => {
                const selected = answers[i];
                const ok = selected === item.correct;
                return (
                  <li
                    key={i}
                    className={`flex items-start gap-3 rounded-xl px-3 py-2 text-sm ${
                      ok ? "bg-emerald-50" : "bg-rose-50"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${
                        ok ? "bg-emerald-500" : "bg-rose-500"
                      }`}
                    >
                      {ok ? "✓" : "✕"}
                    </span>
                    <span className="text-slate-700">
                      <strong>Питання {i + 1}.</strong>{" "}
                      {ok ? (
                        <>
                          Правильно: <em>{item.options[item.correct]}</em>
                        </>
                      ) : (
                        <>
                          Ваша відповідь: <em>{item.options[selected!]}</em>;
                          правильно: <em>{item.options[item.correct]}</em>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            {wrongIndexes.length > 0 && (
              <button
                type="button"
                onClick={retry}
                className="mt-4 rounded-xl border border-violet-300 px-4 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-50"
              >
                Спробувати ще раз ({wrongIndexes.length} помилок)
              </button>
            )}
          </section>
        </div>
      )}
    </div>
  );
}