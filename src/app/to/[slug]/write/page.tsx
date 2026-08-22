import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/firebaseAdmin";
import LetterPaperEditor from "@/components/LetterPaperEditor";
import KakaoBrowserNotice from "@/components/KakaoBrowserNotice";
import { DECORATIONS_BY_ID } from "@/lib/compatibility";

export default async function WriteLetterPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ rec?: string }>;
}) {
  const { slug } = await params;
  const { rec } = await searchParams;

  const snap = await getDb().collection("letterboxes").doc(slug).get();
  if (!snap.exists) {
    notFound();
  }

  const { name } = snap.data() as { name: string };
  const recommendedOrnament = rec && DECORATIONS_BY_ID[rec]
    ? { emoji: DECORATIONS_BY_ID[rec].emoji, label: DECORATIONS_BY_ID[rec].label }
    : null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center px-4 py-10 sm:px-6">
      <p className="text-4xl">✉️</p>
      <h1 className="font-heading mt-3 text-center text-4xl text-[var(--snow)]">
        {name}님의 트리 밑에
      </h1>
      <p className="mt-2 text-center text-[var(--snow)]/70">
        편지지를 꾸며서 놓아두면, {name}님만 열어볼 수 있어요.
      </p>

      <div className="mt-8 w-full">
        <KakaoBrowserNotice />
        <LetterPaperEditor
          slug={slug}
          recipientName={name}
          recommendedOrnament={recommendedOrnament}
        />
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
