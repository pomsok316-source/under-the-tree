import Link from "next/link";
import type { CompatibilityDisplayResult } from "@/app/actions";

export default function CompatibilityResultCard({
  result,
  slug,
}: {
  result: CompatibilityDisplayResult;
  slug: string;
}) {
  return (
    <div className="rounded-2xl border border-[var(--gold)]/40 bg-white/10 p-6 text-center">
      <p className="font-heading text-xl text-[var(--snow)]">🎄 우리 크리스마스 궁합</p>
      <p className="font-heading mt-2 text-6xl text-[var(--gold)]">{result.percent}%</p>
      <p className="mt-1 text-lg text-[var(--snow)]">{result.bandLabel}</p>

      <div className="mt-5 space-y-1.5 text-left text-sm text-[var(--snow)]/90">
        {result.commonalities.map((sentence, i) => (
          <p key={i}>{sentence}</p>
        ))}
      </div>

      <p className="mt-3 text-left text-sm text-[var(--snow)]/60">{result.difference}</p>

      <p className="mt-3 text-sm text-[var(--snow)]/80">{result.oneLiner}</p>

      <div className="mt-5 rounded-xl bg-white/10 px-4 py-3">
        <p className="text-sm text-[var(--snow)]">
          그래서 두 사람에게는 {result.decoration.emoji} {result.decoration.label} 장식이 잘
          어울려요.
        </p>
      </div>

      <Link
        href={`/to/${slug}/write?rec=${result.decoration.id}`}
        className="mt-5 block w-full rounded-xl bg-[var(--holly)] px-4 py-3 text-center font-semibold text-white transition hover:bg-[var(--holly-dark)]"
      >
        이 장식을 트리에 달기
      </Link>

      <p className="mt-3 text-xs text-[var(--snow)]/40">
        🎄 재미로 보는 궁합이에요, 정답은 없어요
      </p>
    </div>
  );
}
