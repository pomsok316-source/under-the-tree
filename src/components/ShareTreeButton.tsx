"use client";

import { useRef, useState } from "react";
import TreeShareCard from "./TreeShareCard";
import type { Ornament } from "@/lib/letterbox";

export default function ShareTreeButton({
  name,
  count,
  themeIds,
  ornaments,
  shareUrl,
}: {
  name: string;
  count: number;
  themeIds: string[];
  ornaments: Ornament[];
  shareUrl: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"idle" | "working" | "error">("idle");

  function downloadImage(dataUrl: string, filename: string) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    a.click();
  }

  async function handleShare() {
    if (!cardRef.current || status === "working") return;
    setStatus("working");
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const filename = `${name}-트리.png`;

      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], filename, { type: "image/png" });
      const shareText = `🎄 내 트리에 선물이 ${count}개 쌓였어요! 너도 편지 보내줄래?`;

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: `${name}님의 트리`,
          text: shareText,
          url: shareUrl,
          files: [file],
        });
      } else if (navigator.share) {
        // 이미지 파일 공유는 지원하지 않는 브라우저: 링크만 공유하고, 이미지는 저장해준다.
        await navigator.share({ title: `${name}님의 트리`, text: shareText, url: shareUrl });
        downloadImage(dataUrl, filename);
      } else {
        downloadImage(dataUrl, filename);
      }
      setStatus("idle");
    } catch (err) {
      if ((err as { name?: string } | null)?.name === "AbortError") {
        setStatus("idle");
        return;
      }
      console.error(err);
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2500);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        disabled={status === "working"}
        className="w-full rounded-xl border border-[var(--gold)]/50 bg-white/10 px-4 py-3 text-center font-semibold text-[var(--snow)] transition hover:bg-white/15 disabled:opacity-60"
      >
        {status === "working"
          ? "이미지 만드는 중..."
          : status === "error"
            ? "공유에 실패했어요, 다시 시도해주세요"
            : "📸 내 트리 SNS에 자랑하기"}
      </button>

      {/* 캡처 전용 카드. 화면 밖으로 밀어내 실제로는 보이지 않지만
          레이아웃은 계산되어야 하므로 display:none 대신 fixed 오프스크린을 쓴다. */}
      <div className="pointer-events-none fixed left-[-9999px] top-0" aria-hidden>
        <TreeShareCard
          ref={cardRef}
          name={name}
          count={count}
          themeIds={themeIds}
          ornaments={ornaments}
        />
      </div>
    </>
  );
}
