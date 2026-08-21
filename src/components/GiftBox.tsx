import { getTheme } from "@/lib/letterbox";

const ROWS = [
  ".R.RR.R.",
  "LLLRRLLL",
  "LLLRRLLL",
  "RRRRRRRR",
  "BBBRRBBB",
  "BBBRRBBB",
  "BBBRRBBB",
  "BBBRRBBB",
];
const CELL = 8;

export default function GiftBox({
  themeId,
  size = 64,
}: {
  themeId: string;
  size?: number;
}) {
  const theme = getTheme(themeId);

  function colorFor(ch: string): string | null {
    if (ch === "R") return "#d9b45a";
    if (ch === "L") return theme.bgFrom;
    if (ch === "B") return theme.bgTo;
    return null;
  }

  return (
    <svg
      viewBox={`0 0 ${ROWS[0].length * CELL} ${ROWS.length * CELL}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      role="img"
      aria-label="선물 상자"
    >
      {ROWS.flatMap((rowStr, row) =>
        rowStr.split("").map((ch, col) => {
          const color = colorFor(ch);
          if (!color) return null;
          return (
            <rect
              key={`${row}-${col}`}
              x={col * CELL}
              y={row * CELL}
              width={CELL}
              height={CELL}
              fill={color}
            />
          );
        })
      )}
    </svg>
  );
}
