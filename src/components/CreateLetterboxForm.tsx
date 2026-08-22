"use client";

import { useActionState, useState } from "react";
import { createLetterboxAction, type CreateLetterboxState } from "@/app/actions";
import CopyableLink from "./CopyableLink";
import PersonalityTest from "./PersonalityTest";
import TypeResultCard from "./TypeResultCard";
import { resolveResult, type AnswerKey } from "@/lib/traits";

const initialState: CreateLetterboxState = { status: "idle" };

type Step = "intro" | "test" | "result" | "name";

export default function CreateLetterboxForm() {
  const [state, formAction, pending] = useActionState(
    createLetterboxAction,
    initialState
  );
  const [step, setStep] = useState<Step>("intro");
  const [answers, setAnswers] = useState<AnswerKey[] | null>(null);

  function handleTestComplete(next: AnswerKey[]) {
    setAnswers(next);
    setStep("result");
  }

  if (state.status === "success") {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const writeLink = `${origin}/to/${state.slug}`;
    const manageLink = `${origin}/my/${state.slug}?token=${state.token}`;

    return (
      <div className="space-y-4">
        <p className="font-heading text-xl text-[var(--gold)]">
          {state.name}님의 트리가 준비됐어요 🎄
        </p>

        <CopyableLink label="① 친구에게 보낼 링크 (편지 쓰는 링크)" value={writeLink} />
        <CopyableLink
          label="② 나만 보는 링크 (받은 편지 확인용 — 지금 꼭 저장하세요!)"
          value={manageLink}
          tone="warning"
        />
        <p className="text-sm text-[var(--snow)]/70">
          관리 링크는 다시 보여드릴 수 없어요. 즐겨찾기하거나 나에게 메시지로
          보내두세요.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {step === "intro" && (
        <div className="text-center">
          <p className="text-sm text-[var(--snow)]/80">
            편지함을 만들기 전에, 짧은 크리스마스 성향 테스트부터 해볼까요?
          </p>
          <button
            type="button"
            onClick={() => setStep("test")}
            className="mt-4 w-full rounded-xl bg-[var(--holly)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--holly-dark)]"
          >
            🎄 나의 크리스마스 성향 테스트 시작하기
          </button>
        </div>
      )}

      {step === "test" && <PersonalityTest onComplete={handleTestComplete} />}

      {step === "result" && answers && (
        <div className="space-y-4">
          <TypeResultCard typeId={resolveResult(answers).typeId} />
          <button
            type="button"
            onClick={() => setStep("name")}
            className="w-full rounded-xl bg-[var(--holly)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--holly-dark)]"
          >
            내 편지함 만들기
          </button>
        </div>
      )}

      {step === "name" && answers && (
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="answers" value={answers.join(",")} readOnly />
          <input
            name="name"
            placeholder="당신의 이름을 알려주세요"
            maxLength={30}
            required
            autoFocus
            className="w-full rounded-xl border border-white/20 bg-white/95 px-4 py-3 text-[var(--pine-dark)] placeholder:text-[var(--pine-dark)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
          />
          {state.status === "error" && (
            <p className="text-sm text-red-300">{state.error}</p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-[var(--holly)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--holly-dark)] disabled:opacity-60"
          >
            {pending ? "트리를 세우는 중..." : "내 편지함 만들기"}
          </button>
        </form>
      )}
    </div>
  );
}
