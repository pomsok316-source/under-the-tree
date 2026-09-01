"use client";

import { useState } from "react";
import DecoratedTree from "./DecoratedTree";
import GiftBox from "./GiftBox";
import { DEFAULT_THEME_ID, type Letter, type Ornament } from "@/lib/letterbox";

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

      {interactive && openLetter && lettersLocked && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
          onClick={() => setOpenIndex(null)}
        >
          <div
            className="animate-modal-pop w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-4xl">🔒</p>
            <p className="font-heading mt-2 text-xl text-[var(--pine-dark)]">
              아직 열어볼 수 없어요
            </p>
            <p className="mt-1 text-sm text-[var(--pine-dark)]/70">
              {unlockHint ?? "크리스마스 당일 자정(00:00)에 열어볼 수 있어요."}
            </p>
            <button
              type="button"
              onClick={() => setOpenIndex(null)}
              className="mt-4 rounded-full bg-[var(--pine-dark)] px-4 py-1.5 text-sm text-white"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {interactive && openLetter && !lettersLocked && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
          onClick={() => setOpenIndex(null)}
        >
          <div
            className="animate-modal-pop max-h-[85dvh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- base64 data URL, not an optimizable remote/static image */}
            <img
              src={openLetter.imageDataUrl}
              alt={openLetter.previewText || `${openLetter.senderName}님의 편지`}
              className="w-full"
            />
            <div className="flex items-center justify-between px-5 py-3 text-[var(--pine-dark)]">
              <div>
                <p className="font-heading text-lg">{openLetter.senderName}</p>
                <p className="text-xs opacity-60">{openLetter.createdAt}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenIndex(null)}
                className="rounded-full bg-[var(--pine-dark)] px-3 py-1.5 text-sm text-white"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
