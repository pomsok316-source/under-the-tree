import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/firebaseAdmin";
import GiftTreeScene from "@/components/GiftTreeScene";
import { DEFAULT_THEME_ID, sortOrnamentsByDecoratedAt, type Ornament } from "@/lib/letterbox";

export default async function LetterboxLandingPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const boxRef = getDb().collection("letterboxes").doc(slug);
  const boxSnap = await boxRef.get();
  if (!boxSnap.exists) {
    notFound();
  }

  const { name } = boxSnap.data() as { name: string };

  const lettersSnap = await boxRef
    .collection("letters")
    .select("themeId", "ornament", "ornamentDecoratedAt")
    .get();
  const themeIds = lettersSnap.docs.map(
    (doc) => (doc.data().themeId as string | undefined) ?? DEFAULT_THEME_ID
  );
  const ornaments = sortOrnamentsByDecoratedAt(
    lettersSnap.docs.map((doc) => ({
      ornament: (doc.data().ornament as Ornament | undefined) ?? null,
      ornamentDecoratedAtMs:
        (
          doc.data().ornamentDecoratedAt as
            | FirebaseFirestore.Timestamp
            | undefined
        )?.toMillis() ?? 0,
    }))
  );

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center px-4 py-10 sm:px-6">
      <p className="text-4xl">🎄</p>
      <h1 className="font-heading mt-3 text-center text-4xl text-[var(--snow)]">
        {name}님의 트리 밑
      </h1>
      <p className="mt-2 text-center text-[var(--snow)]/70">
        친구들이 놓고 간 선물이 쌓여있어요.
      </p>

      <div className="mt-8 w-full">
        <GiftTreeScene
          count={themeIds.length}
          themeIds={themeIds}
          ornaments={ornaments}
          emptyHint="아직 아무도 선물을 놓고 가지 않았어요. 첫 번째가 되어보세요!"
        />
      </div>

      <Link
        href={`/to/${slug}/match`}
        className="mt-8 w-full rounded-xl border border-[var(--gold)]/50 bg-white/10 px-4 py-3 text-center font-semibold text-[var(--snow)] transition hover:bg-white/15"
      >
        🎄 {name}님과 크리스마스 궁합 보기
      </Link>

      <Link
        href={`/to/${slug}/write`}
        className="mt-3 w-full rounded-xl bg-[var(--holly)] px-4 py-3 text-center font-semibold text-white transition hover:bg-[var(--holly-dark)]"
      >
        🎁 나도 선물 보내기
      </Link>

      <Link
        href="/"
        className="mt-6 text-sm text-[var(--snow)]/50 underline underline-offset-4 hover:text-[var(--snow)]"
      >
        나도 편지함 만들기
      </Link>
    </main>
  );
}
