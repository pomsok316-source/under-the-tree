import { getPersonalityType } from "@/lib/traits";

export default function TypeResultCard({
  typeId,
  eyebrow = "나의 크리스마스 성향은",
}: {
  typeId: string;
  eyebrow?: string;
}) {
  const type = getPersonalityType(typeId);

  return (
    <div className="rounded-2xl border border-[var(--gold)]/40 bg-white/10 p-6 text-center">
      <p className="text-xs text-[var(--snow)]/60">{eyebrow}</p>
      <p className="mt-2 text-5xl">{type.emoji}</p>
      <p className="font-heading mt-2 text-3xl text-[var(--snow)]">{type.name}</p>
      <p className="mt-2 text-sm text-[var(--snow)]/80">{type.description}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {type.keywords.map((kw) => (
          <span
            key={kw}
            className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-[var(--snow)]/80"
          >
            #{kw}
          </span>
        ))}
      </div>
      <p className="mt-4 text-xs text-[var(--snow)]/40">
        🎄 재미로 보는 크리스마스 성향 테스트예요
      </p>
    </div>
  );
}
