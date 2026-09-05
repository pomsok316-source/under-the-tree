"use client";

import { useState } from "react";
import DecoratedTree from "./DecoratedTree";
import GiftBox from "./GiftBox";
import { DEFAULT_THEME_ID, getTheme, type Letter, type Ornament } from "@/lib/letterbox";

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export default function GiftTreeScene({
  count,
  themeIds,
  ornaments = [],
  interactive = false,
  letters,
  highlightLastAsNew = false,
  emptyHint = "아직 놓인 선물이 없어요.",
  lettersLocked = false,
  unlockHint,
}: {
  count: number;
  themeIds: string[];
  ornaments?: Ornament[];
  interactive?: boolean;
  letters?: Letter[];
  highlightLastAsNew?: boolean;
  emptyHint?: string;
  // true면 편지 내용은 아직 공개하지 않고, 열어보려 할 때 안내만 보여준다.
  lettersLocked?: boolean;
  unlockHint?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const openLetter =
    interactive && openIndex !== null ? letters?.[openIndex] : undefined;

  const boxes = Array.from({ length: count }, (_, i) => ({
    themeId: themeIds[i] ?? DEFAULT_THEME_ID,
    rotation: Math.round(pseudoRandom(i * 17.31 + 3) * 16 - 8),
    lift: Math.round(pseudoRandom(i * 44.7 + 9) * 6),
  }));

  return (
    <div className="flex flex-col items-center">
      <DecoratedTree ornaments={ornaments} className="w-56 sm:w-72" />

      {count === 0 ? (
        <p className="mt-2 text-sm text-[var(--snow)]/60">{emptyHint}</p>
      ) : (
        <div className="-mt-3 flex flex-wrap items-end justify-center gap-1.5 px-2">
          {boxes.map((box, i) => (
            <div
              key={i}
              style={{ transform: `rotate(${box.rotation}deg) translateY(${box.lift}px)` }}
            >
              <button
                type="button"
                disabled={!interactive}
                onClick={() => interactive && setOpenIndex(i)}
                className={`block transition-transform ${
                  interactive ? "cursor-pointer hover:-translate-y-1" : "cursor-default"
                } ${highlightLastAsNew && i === boxes.length - 1 ? "animate-gift-pop" : ""}`}
              >
                <GiftBox themeId={box.themeId} size={56} />
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="mt-3 text-sm text-[var(--snow)]/70">
        선물 {count}개가 트리 밑에 있어요
        {interactive && count > 0 ? " · 눌러서 열어보세요" : ""}
      </p>

      {interactive && openLetter && (
        <LetterOpenModal
          key={openLetter.id}
          letter={openLetter}
          locked={lettersLocked}
          unlockHint={unlockHint}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}

function LetterOpenModal({
  letter,
  locked,
  unlockHint,
  onClose,
}: {
  letter: Letter;
  locked: boolean;
  unlockHint?: string;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<"closed" | "opening" | "open">("closed");
  const [shaking, setShaking] = useState(false);
  const theme = getTheme(letter.themeId);

  function handleEnvelopeTap() {
    if (locked) {
      setShaking(true);
      setTimeout(() => setShaking(false), 450);
      return;
    }
    if (stage !== "closed") return;
    setStage("opening");
    setTimeout(() => setStage("open"), 550);
  }

  if (stage === "open") {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
        onClick={onClose}
      >
        <div
          className="animate-letter-rise max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- base64 data URL, not an optimizable remote/static image */}
          <img
            src={letter.imageDataUrl}
            alt={letter.previewText || `${letter.senderName}님의 편지`}
            className="w-full"
          />
          <div className="flex items-center justify-between px-5 py-3 text-[var(--pine-dark)]">
            <div>
              <p className="font-heading text-lg">{letter.senderName}</p>
              <p className="text-xs opacity-60">{letter.createdAt}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[var(--pine-dark)] px-3 py-1.5 text-sm text-white"
            >
              닫기
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-sm flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleEnvelopeTap}
          aria-label={locked ? "아직 열 수 없는 편지" : "편지 봉투 열기"}
          className={`relative aspect-[3/2] w-full max-w-[280px] overflow-visible rounded-xl shadow-2xl [perspective:900px] ${
            stage === "closed" && !locked ? "animate-envelope-peek" : ""
          } ${shaking ? "animate-envelope-shake" : ""}`}
        >
          {/* 봉투 몸체 */}
          <div
            className="absolute inset-0 overflow-hidden rounded-xl"
            style={{
              background: `linear-gradient(160deg, ${theme.bgFrom}, ${theme.bgTo})`,
            }}
          >
            <div
              className="absolute inset-x-0 bottom-0 top-[38%]"
              style={{
                clipPath: "polygon(0 0, 50% 62%, 100% 0, 100% 100%, 0 100%)",
                background: "rgba(0,0,0,0.1)",
              }}
            />
          </div>

          {/* 봉투 뚜껑 (열리면 뒤로 접힌다) */}
          <div
            className={`absolute inset-x-0 top-0 h-[55%] origin-top ${
              stage === "opening" ? "animate-envelope-flap-open" : ""
            }`}
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              background: `linear-gradient(200deg, ${theme.bgTo}, ${theme.bgFrom})`,
              backfaceVisibility: "hidden",
            }}
          />

          {/* 왁스 씰 */}
          <div
            className="absolute left-1/2 top-[38%] flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
            style={{
              background:
                "radial-gradient(circle at 32% 26%, #f6e2a1, var(--gold) 55%, #a9782c 100%)",
              boxShadow:
                "inset 0 2px 3px rgba(255,255,255,0.55), inset 0 -3px 5px rgba(0,0,0,0.35), 0 3px 6px rgba(0,0,0,0.35)",
            }}
          >
            <svg
              viewBox="0 0 24 24"
              width="19"
              height="19"
              aria-hidden
              fill="rgba(90,58,10,0.55)"
              stroke="rgba(90,58,10,0.55)"
              strokeWidth="1.1"
              strokeLinejoin="round"
            >
              <path d="M12 4c2.6 2 3.6 5 2.7 8.4-2.4.5-4.9-.2-6.3-2.3C6.9 7.6 8.7 5.2 12 4Z" />
              <path d="M12 4c-2.6 2-3.6 5-2.7 8.4 2.4.5 4.9-.2 6.3-2.3C17.1 7.6 15.3 5.2 12 4Z" />
              <circle cx="12" cy="16" r="1.5" stroke="none" />
              <circle cx="9.4" cy="17.8" r="1.15" stroke="none" />
              <circle cx="14.6" cy="17.8" r="1.15" stroke="none" />
            </svg>
          </div>
        </button>

        <div className="text-center">
          <p className="font-heading text-xl text-[var(--snow)]">
            {letter.senderName || "이름 모를 산타"}님이 보낸 편지
          </p>
          <p className="mt-1 text-sm text-[var(--snow)]/70">
            {locked
              ? (unlockHint ?? "크리스마스 당일 자정(00:00)에 열어볼 수 있어요.")
              : "톡, 눌러서 열어보세요"}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="text-sm text-[var(--snow)]/50 underline underline-offset-4"
        >
          닫기
        </button>
      </div>
    </div>
  );
}
