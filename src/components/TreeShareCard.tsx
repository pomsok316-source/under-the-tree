import { forwardRef } from "react";
import DecoratedTree from "./DecoratedTree";
import GiftBox from "./GiftBox";
import { buildGiftBoxLayout } from "@/lib/giftBoxLayout";
import type { Ornament } from "@/lib/letterbox";

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// 트리/선물 밑에 살짝 쌓인 눈. 정적인 이미지라 애니메이션 없이, 눈이
// 소복이 쌓인 모습만 표현한다 (Snowfall 컴포넌트의 흩날리는 눈과는 다른 용도).
function SnowGround({ className = "" }: { className?: string }) {
  const sparkles = Array.from({ length: 9 }, (_, i) => ({
    cx: 10 + pseudoRandom(i * 11.7 + 4) * 340,
    cy: 44 + pseudoRandom(i * 5.3 + 8) * 18,
    r: 1.2 + pseudoRandom(i * 3.1 + 2) * 1.5,
    opacity: 0.5 + pseudoRandom(i * 7.9 + 6) * 0.5,
  }));

  return (
    <svg
      viewBox="0 0 360 70"
      preserveAspectRatio="none"
      className={className}
      aria-hidden
    >
      <path
        d="M0,42 C36,20 72,54 110,34 C150,14 186,50 226,30 C266,12 302,46 360,26 L360,70 L0,70 Z"
        fill="#f2f8ff"
        opacity="0.96"
      />
      <path
        d="M0,42 C36,20 72,54 110,34 C150,14 186,50 226,30 C266,12 302,46 360,26"
        fill="none"
        stroke="rgba(200,220,245,0.55)"
        strokeWidth="2"
      />
      {sparkles.map((s, i) => (
        <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity={s.opacity} />
      ))}
    </svg>
  );
}

// SNS 공유용 이미지로 캡처되는 카드. 실제 화면과 분리된 별도 레이아웃이라
// (그림자/애니메이션 없이 고정된 한 프레임) 캡처 결과가 항상 안정적이다.
const TreeShareCard = forwardRef<
  HTMLDivElement,
  { name: string; count: number; themeIds: string[]; ornaments: Ornament[] }
>(function TreeShareCard({ name, count, themeIds, ornaments }, ref) {
  const boxes = buildGiftBoxLayout(count, themeIds);

  return (
    <div
      ref={ref}
      className="relative flex w-[360px] flex-col items-center overflow-hidden rounded-3xl px-6 pb-7 pt-8 text-center"
      style={{
        background:
          "radial-gradient(ellipse at top, #1a2452 0%, #0e1530 55%, #04060f 100%)",
      }}
    >
      <p className="relative z-10 font-heading text-2xl text-[var(--snow)]">
        🎄 {name}님의 트리
      </p>

      <div className="relative mt-2 w-full">
        <SnowGround className="pointer-events-none absolute inset-x-0 bottom-[6px] z-0" />

        <DecoratedTree ornaments={ornaments} className="relative z-10 mx-auto w-56" />

        {count > 0 && (
          <div className="relative z-10 -mt-3 flex flex-wrap items-end justify-center gap-1.5 px-2">
            {boxes.map((box, i) => (
              <div
                key={i}
                style={{
                  transform: `rotate(${box.rotation}deg) translateY(${box.lift}px)`,
                }}
              >
                <GiftBox themeId={box.themeId} size={48} />
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="relative z-10 mt-3 text-sm text-[var(--snow)]/80">
        선물 {count}개가 트리 밑에 쌓였어요 🎁
      </p>

      <p className="relative z-10 mt-5 text-xs tracking-wide text-[var(--gold)]">
        🎄 트리밑에 · christmas-letters
      </p>
    </div>
  );
});

export default TreeShareCard;
