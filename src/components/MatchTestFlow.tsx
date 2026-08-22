"use client";

import { useActionState, useRef, useState } from "react";
import { computeCompatibilityAction, type CompatibilityState } from "@/app/actions";
import PersonalityTest from "./PersonalityTest";
import TypeResultCard from "./TypeResultCard";
import CompatibilityResultCard from "./CompatibilityResultCard";
import type { AnswerKey } from "@/lib/traits";

const initialState: CompatibilityState = { status: "idle" };

export default function MatchTestFlow({
  slug,
  recipientName,
}: {
  slug: string;
  recipientName: string;
}) {
  const [state, formAction, pending] = useActionState(
    computeCompatibilityAction,
    initialState
  );
  const [step, setStep] = useState<"intro" | "test">("intro");
  const [friendAnswers, setFriendAnswers] = useState<AnswerKey[] | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const answersInputRef = useRef<HTMLInputElement>(null);

  function handleTestComplete(answers: AnswerKey[]) {
    setFriendAnswers(answers);
    if (answersInputRef.current) answersInputRef.current.value = answers.join(",");
    formRef.current?.requestSubmit();
  }

  if (state.status === "success") {
    return (
      <div className="space-y-4">
        <TypeResultCard typeId={state.result.friendTypeId} eyebrow="당신의 크리스마스 성향은" />
        <CompatibilityResultCard result={state.result} slug={slug} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {step === "intro" && (
        <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center">
          <p className="text-4xl">🎄</p>
          <p className="font-heading mt-3 text-2xl text-[var(--snow)]">
            {recipientName}님과 크리스마스 궁합 보기
          </p>
          <p className="mt-2 text-sm text-[var(--snow)]/70">
            12개의 짧은 질문에 답하면, {recipientName}님과의 크리스마스 궁합을 볼 수 있어요.
          </p>
          <button
            type="button"
            onClick={() => setStep("test")}
            className="mt-5 w-full rounded-xl bg-[var(--holly)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--holly-dark)]"
          >
            테스트 시작하기
          </button>
        </div>
      )}

      {step === "test" && !friendAnswers && (
        <div className="rounded-2xl border border-white/15 bg-white/10 p-5">
          <PersonalityTest onComplete={handleTestComplete} />
        </div>
      )}

      {friendAnswers && pending && (
        <p className="text-center text-sm text-[var(--snow)]/60">궁합을 계산하는 중...</p>
      )}

      {state.status === "error" && (
        <p className="rounded-lg bg-white/90 px-3 py-2 text-center text-sm text-[var(--holly)]">
          {state.error}
        </p>
      )}

      <form ref={formRef} action={formAction} className="hidden">
        <input type="hidden" name="slug" value={slug} />
        <input ref={answersInputRef} type="hidden" name="answers" />
      </form>
    </div>
  );
}
