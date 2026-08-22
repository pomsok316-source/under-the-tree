"use client";

import { useState } from "react";
import { TEST_QUESTIONS, type AnswerKey } from "@/lib/traits";

export default function PersonalityTest({
  onComplete,
}: {
  onComplete: (answers: AnswerKey[]) => void;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<AnswerKey[]>([]);

  const question = TEST_QUESTIONS[step];
  const progress = ((step + 1) / TEST_QUESTIONS.length) * 100;

  function choose(key: AnswerKey) {
    const next = [...answers.slice(0, step), key];
    setAnswers(next);
    if (step + 1 < TEST_QUESTIONS.length) {
      setTimeout(() => setStep((s) => s + 1), 150);
    } else {
      onComplete(next);
    }
  }

  function goBack() {
    if (step === 0) return;
    setStep((s) => s - 1);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={goBack}
            aria-label="이전 문항"
            className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-sm text-[var(--snow)]"
          >
            ←
          </button>
        )}
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-[var(--gold)] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="shrink-0 text-xs text-[var(--snow)]/60">
          {step + 1}/{TEST_QUESTIONS.length}
        </span>
      </div>

      <p className="font-heading text-center text-2xl text-[var(--snow)]">
        {question.prompt}
      </p>

      <div className="space-y-2.5">
        {question.answers.map((a) => (
          <button
            key={a.key}
            type="button"
            onClick={() => choose(a.key)}
            className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition ${
              answers[step] === a.key
                ? "border-[var(--gold)] bg-[var(--gold)]/20 text-[var(--snow)]"
                : "border-white/15 bg-white/10 text-[var(--snow)]/90 hover:bg-white/15"
            }`}
          >
            <span className="mr-2 font-semibold text-[var(--gold)]">{a.key}</span>
            {a.text}
          </button>
        ))}
      </div>
    </div>
  );
}
