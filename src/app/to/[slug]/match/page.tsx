import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/firebaseAdmin";
import MatchTestFlow from "@/components/MatchTestFlow";

export default async function MatchPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // 성향 원본 정보(traits/answers)는 절대 조회하지 않는다 — name만 공개 정보로 사용.
  const snap = await getDb().collection("letterboxes").doc(slug).get();
  if (!snap.exists) {
    notFound();
  }

  const { name } = snap.data() as { name: string };

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center px-4 py-10 sm:px-6">
      <p className="text-4xl">🎄</p>
      <h1 className="font-heading mt-3 text-center text-4xl text-[var(--snow)]">
        {name}님과 크리스마스 궁합
      </h1>

      <div className="mt-8 w-full">
        <MatchTestFlow slug={slug} recipientName={name} />
      </div>

      <Link
        href={`/to/${slug}`}
        className="mt-8 text-sm text-[var(--snow)]/50 underline underline-offset-4 hover:text-[var(--snow)]"
      >
        트리 밑으로 돌아가기
      </Link>
    </main>
  );
}
