import { forwardRef, type ReactNode } from "react";
import ChristmasTree, {
  TREE_PIVOT_X_PERCENT,
  TREE_PIVOT_Y_PERCENT,
} from "./ChristmasTree";
import {
  ORNAMENT_DRAWING_PX,
  ORNAMENT_STICKER_FONT_SIZE,
  type Ornament,
} from "@/lib/letterbox";

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function tiltFor(ornament: Ornament): number {
  return pseudoRandom(ornament.x * 7.13 + ornament.y * 3.71) * 14 - 7;
}

function OrnamentView({ ornament }: { ornament: Ornament }) {
  const tilt = tiltFor(ornament);
  return (
    <div
      className="absolute select-none"
      style={{
        left: `${ornament.x}%`,
        top: `${ornament.y}%`,
        transform: `translate(-50%, -50%) rotate(${tilt}deg)`,
      }}
    >
      {ornament.type === "sticker" ? (
        <span
          className="block leading-none"
          style={{
            fontSize: ORNAMENT_STICKER_FONT_SIZE[ornament.size],
            filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.45))",
          }}
        >
          {ornament.sticker}
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- base64 data URL, not an optimizable remote/static image
        <img
          src={ornament.imageDataUrl}
          alt="트리 장식"
          draggable={false}
          style={{
            width: ORNAMENT_DRAWING_PX[ornament.size],
            height: ORNAMENT_DRAWING_PX[ornament.size],
            filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.45))",
          }}
          className="pointer-events-none object-contain"
        />
      )}
    </div>
  );
}

const DecoratedTree = forwardRef<
  HTMLDivElement,
  { ornaments: Ornament[]; className?: string; children?: ReactNode }
>(function DecoratedTree({ ornaments, className = "", children }, ref) {
  return (
    <div
      ref={ref}
      className={`animate-tree-sway relative ${className}`}
      style={{
        transformOrigin: `${TREE_PIVOT_X_PERCENT}% ${TREE_PIVOT_Y_PERCENT}%`,
      }}
    >
      <ChristmasTree className="w-full" />
      {ornaments.map((ornament, i) => (
        <OrnamentView key={i} ornament={ornament} />
      ))}
      {children}
    </div>
  );
});

export default DecoratedTree;
