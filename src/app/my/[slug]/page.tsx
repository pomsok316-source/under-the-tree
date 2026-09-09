import { notFound } from "next/navigation";
import Link from "next/link";
import { getDb } from "@/lib/firebaseAdmin";
import CopyableLink from "@/components/CopyableLink";
import GiftTreeScene from "@/components/GiftTreeScene";
import ShareTreeButton from "@/components/ShareTreeButton";
import { sortOrnamentsByDecoratedAt, type Letter, type Ornament } from "@/lib/letterbox";
import { getChristmasCountdown, isLetterUnlocked } from "@/lib/christmas";

function formatDate(value: unknown): string {
  const timestamp = value as { toDate?: () => Date } | undefined;
  const date = timestamp?.toDate?.();
  if (!date) return "";
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function ManageLetterboxPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { slug } = await params;
  const { token } = await searchParams;

  const boxRef = getDb().collection("letterboxes").doc(slug);
  const boxSnap = await boxRef.get();

  if (!boxSnap.exists) {
    notFound();
  }

  const box = boxSnap.data() as { name: string; token: string };

  if (!token || token !== box.token) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
        <h1 className="font-heading text-3xl text-[var(--snow)]">
          이 편지함의 주인만 볼 수 있어요
        </h1>
        <p className="mt-2 text-[var(--snow)]/70">
          관리 링크가 정확한지 확인해주세요.
        </p>
        <Link
          href="/"
          className="mt-8 text-sm text-[var(--snow)]/50 underline underline-offset-4 hover:text-[var(--snow)]"
        >
          홈으로 돌아가기
        </Link>
      </main>
    );
  }

  const lettersSnap = await boxRef
    .collection("letters")
    .orderBy("createdAt", "desc")
    .get();

  const unlocked = isLetterUnlocked();

  const letters: Letter[] = lettersSnap.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      senderName: data.senderName,
      themeId: data.themeId ?? "classic",
      // 편지 내용은 크리스마스 전까지 서버에서부터 아예 내려보내지 않는다
      // (클라이언트 devtools로도 미리 볼 수 없도록).
      imageDataUrl: unlocked ? data.imageDataUrl : "",
      previewText: unlocked ? (data.previewText ?? "") : "",
      ornament: data.ornament ?? null,
      createdAt: formatDate(data.createdAt),
    };
  });

  const themeIds = letters.map((letter) => letter.themeId);
  // 장식은 편지가 도착한 순서가 아니라, 실제로 트리에 "단" 시각 순으로 쌓아야
  // 나중에 단 장식이 항상 앞에 보인다 (다른 페이지들과 순서를 통일하기 위함).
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

  const { days, hours, minutes } = getChristmasCountdown();
  const unlockHint = unlocked
    ? undefined
    : days > 0
      ? `크리스마스 당일 자정(00:00)에 열어볼 수 있어요.\n(D-${days})`
      : `크리스마스 당일 자정(00:00)에 열어볼 수 있어요.\n(${hours}시간 ${minutes}분 남음)`;

  const origin =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");
  const writeLink = origin ? `${origin}/to/${slug}` : `/to/${slug}`;

  return (
    <main className="mx-auto min-h-dvh max-w-lg px-6 py-16">
      <div className="text-center">
        <h1 className="font-heading text-4xl text-[var(--snow)]">
          {box.name}님의 트리 밑
        </h1>
        <p className="mt-2 text-[var(--snow)]/70">
          {letters.length > 0
            ? `${letters.length}통의 편지가 도착했어요`
            : "아직 도착한 편지가 없어요"}
        </p>
        {letters.length > 0 && !unlocked && (
          <p className="mt-1 whitespace-pre-line text-sm text-[var(--gold)]">
            {unlockHint}
          </p>
        )}
      </div>

      <div className="mt-6">
        <CopyableLink label="친구에게 공유할 링크" value={writeLink} />
      </div>

      <div className="mt-8">
        <GiftTreeScene
          count={letters.length}
          themeIds={themeIds}
          ornaments={ornaments}
          letters={letters}
          interactive
          emptyHint="아직 도착한 선물이 없어요. 링크를 친구에게 공유해보세요!"
          lettersLocked={!unlocked}
          unlockHint={unlockHint}
        />
      </div>

      <div className="mt-6">
        <ShareTreeButton
          name={box.name}
          count={letters.length}
          themeIds={themeIds}
          ornaments={ornaments}
          shareUrl={writeLink}
        />
      </div>
    </main>
  );
}
