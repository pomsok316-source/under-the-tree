import { forwardRef } from "react";
import DecoratedTree from "./DecoratedTree";
import GiftBox from "./GiftBox";
import { buildGiftBoxLayout } from "@/lib/giftBoxLayout";
import type { Ornament } from "@/lib/letterbox";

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
      className="flex w-[360px] flex-col items-center rounded-3xl px-6 pb-7 pt-8 text-center"
      style={{
        background:
          "radial-gradient(ellipse at top, #123b2d 0%, #0a2820 55%, #051a14 100%)",
      }}
    >
      <p className="font-heading text-2xl text-[var(--snow)]">
        🎄 {name}님의 트리
      </p>

      <div className="relative mt-2">
        <DecoratedTree ornaments={ornaments} className="w-56" />
      </div>

      {count > 0 && (
        <div className="-mt-3 flex flex-wrap items-end justify-center gap-1.5 px-2">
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

      <p className="mt-3 text-sm text-[var(--snow)]/80">
        선물 {count}개가 트리 밑에 쌓였어요 🎁
      </p>

      <p className="mt-5 text-xs tracking-wide text-[var(--gold)]">
        🎄 트리밑에 · christmas-letters
      </p>
    </div>
  );
});

export default TreeShareCard;
