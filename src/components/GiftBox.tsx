import { useId } from "react";
import { getTheme } from "@/lib/letterbox";

export default function GiftBox({
  themeId,
  size = 64,
}: {
  themeId: string;
  size?: number;
}) {
  const theme = getTheme(themeId);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const bodyGrad = `box-body-${uid}`;
  const lidGrad = `box-lid-${uid}`;
  const ribbonGrad = `box-ribbon-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label="선물 상자"
      overflow="visible"
    >
      <defs>
        <linearGradient id={bodyGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={theme.bgFrom} />
          <stop offset="100%" stopColor={theme.bgTo} />
        </linearGradient>
        <linearGradient id={lidGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.bgFrom} stopOpacity={0.95} />
          <stop offset="100%" stopColor={theme.bgTo} />
        </linearGradient>
        <linearGradient id={ribbonGrad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f6e2a1" />
          <stop offset="100%" stopColor="#b9862e" />
        </linearGradient>
      </defs>

      {/* 바닥 그림자 */}
      <ellipse cx="60" cy="111" rx="38" ry="5" fill="rgba(0,0,0,0.28)" />

      {/* 상자 몸통 */}
      <rect
        x="16"
        y="60"
        width="88"
        height="46"
        rx="6"
        fill={`url(#${bodyGrad})`}
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.5"
      />
      {/* 몸통 광택 */}
      <path
        d="M24 62 Q30 90 24 104"
        stroke="rgba(255,255,255,0.35)"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      {/* 몸통 하단 음영 */}
      <rect x="16" y="94" width="88" height="12" rx="4" fill="rgba(0,0,0,0.12)" />

      {/* 세로 리본 (몸통) */}
      <rect x="51" y="60" width="18" height="46" fill={`url(#${ribbonGrad})`} />
      <rect x="51" y="60" width="5" height="46" fill="rgba(255,255,255,0.35)" />

      {/* 뚜껑 */}
      <rect
        x="10"
        y="46"
        width="100"
        height="20"
        rx="7"
        fill={`url(#${lidGrad})`}
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />
      <rect x="10" y="46" width="100" height="7" rx="3.5" fill="rgba(255,255,255,0.25)" />

      {/* 가로 리본 (뚜껑) */}
      <rect x="10" y="49" width="100" height="12" fill={`url(#${ribbonGrad})`} />
      <rect x="51" y="46" width="18" height="20" fill={`url(#${ribbonGrad})`} />

      {/* 리본 매듭 & 고리 */}
      <path
        d="M60 46 Q40 43 33 26 Q30 15 42 15 Q54 16 60 38 Z"
        fill={`url(#${ribbonGrad})`}
      />
      <path
        d="M60 46 Q80 43 87 26 Q90 15 78 15 Q66 16 60 38 Z"
        fill={`url(#${ribbonGrad})`}
      />
      <path
        d="M60 46 Q46 44 40 30"
        stroke="rgba(0,0,0,0.14)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M60 46 Q74 44 80 30"
        stroke="rgba(0,0,0,0.14)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* 리본 꼬리 */}
      <path d="M55 44 L47 60 L57 52 Z" fill={`url(#${ribbonGrad})`} />
      <path d="M65 44 L73 60 L63 52 Z" fill={`url(#${ribbonGrad})`} />

      {/* 매듭 중심 */}
      <circle cx="60" cy="45" r="7" fill={`url(#${ribbonGrad})`} />
      <circle cx="60" cy="45" r="7" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="1" />
    </svg>
  );
}
