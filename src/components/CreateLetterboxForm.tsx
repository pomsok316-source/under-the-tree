"use client";

import { useActionState } from "react";
import { createLetterboxAction, type CreateLetterboxState } from "@/app/actions";
import CopyableLink from "./CopyableLink";

const initialState: CreateLetterboxState = { status: "idle" };

export default function CreateLetterboxForm() {
  const [state, formAction, pending] = useActionState(
    createLetterboxAction,
    initialState
  );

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
    <form action={formAction} className="space-y-3">
      <input
        name="name"
        placeholder="당신의 이름을 알려주세요"
        maxLength={30}
        required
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
  );
}
