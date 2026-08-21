const CELL = 12;
const CENTER_COL = 7;
const TRUNK_ROWS = [20, 21];

const HALF_WIDTHS: Record<number, number> = {
  2: 1,
  3: 1,
  4: 2,
  5: 2,
  6: 3,
  7: 3,
  8: 2,
  9: 3,
  10: 4,
  11: 4,
  12: 5,
  13: 5,
  14: 4,
  15: 5,
  16: 6,
  17: 6,
  18: 7,
  19: 7,
};

function tierShades(row: number): [string, string] {
  if (row <= 7) return ["#2f6b4f", "#1c4a3a"];
  if (row <= 13) return ["#245a41", "#173d2d"];
  return ["#123b2d", "#0a2820"];
}

type Cell = { row: number; col: number; color: string };

const treeCells: Cell[] = [];
for (const rowStr of Object.keys(HALF_WIDTHS)) {
  const row = Number(rowStr);
  const half = HALF_WIDTHS[row];
  const [light, dark] = tierShades(row);
  for (let col = CENTER_COL - half; col <= CENTER_COL + half; col++) {
    treeCells.push({ row, col, color: row % 2 === 0 ? light : dark });
  }
}

const trunkCells: Cell[] = [];
for (const row of TRUNK_ROWS) {
  for (let col = CENTER_COL - 1; col <= CENTER_COL + 1; col++) {
    trunkCells.push({ row, col, color: "#5b3a20" });
  }
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const LIGHT_COLORS = ["#d9b45a", "#e2434a", "#fdf8ef", "#8fc7ff"];
const LIGHT_COUNT = 12;

const lights = Array.from({ length: LIGHT_COUNT }, (_, i) => {
  const idx = Math.floor(pseudoRandom(i * 12.9898) * treeCells.length);
  const cell = treeCells[idx];
  return {
    id: i,
    row: cell.row,
    col: cell.col,
    color: LIGHT_COLORS[i % LIGHT_COLORS.length],
    delay: pseudoRandom(i * 37.719) * 3,
    duration: 1.6 + pseudoRandom(i * 91.345) * 1.4,
  };
});

const GRID_COLS = CENTER_COL * 2 + 1;
const GRID_ROWS = 22;
export const TREE_VIEW_WIDTH = GRID_COLS * CELL;
export const TREE_VIEW_HEIGHT = GRID_ROWS * CELL;

// 트리가 흔들릴 때의 중심축(밑둥) 위치 - 트리 컨테이너 기준 퍼센트
export const TREE_PIVOT_X_PERCENT = ((CENTER_COL + 0.5) * CELL / TREE_VIEW_WIDTH) * 100;
export const TREE_PIVOT_Y_PERCENT = ((TRUNK_ROWS[0]) * CELL / TREE_VIEW_HEIGHT) * 100;

export default function ChristmasTree({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${TREE_VIEW_WIDTH} ${TREE_VIEW_HEIGHT}`}
      className={className}
      shapeRendering="crispEdges"
      role="img"
      aria-label="픽셀 크리스마스 트리"
    >
      <g>
        {trunkCells.map((c, i) => (
          <rect
            key={`trunk-${i}`}
            x={c.col * CELL}
            y={c.row * CELL}
            width={CELL}
            height={CELL}
            fill={c.color}
          />
        ))}
        {treeCells.map((c, i) => (
          <rect
            key={i}
            x={c.col * CELL}
            y={c.row * CELL}
            width={CELL}
            height={CELL}
            fill={c.color}
          />
        ))}
        <rect
          x={CENTER_COL * CELL}
          y={CELL}
          width={CELL}
          height={CELL}
          fill="#d9b45a"
          className="animate-twinkle"
          style={{
            animationDuration: "2.4s",
            transformOrigin: `${(CENTER_COL + 0.5) * CELL}px ${1.5 * CELL}px`,
          }}
        />
        {lights.map((l) => (
          <rect
            key={`light-${l.id}`}
            x={l.col * CELL + CELL * 0.25}
            y={l.row * CELL + CELL * 0.25}
            width={CELL * 0.5}
            height={CELL * 0.5}
            fill={l.color}
            className="animate-twinkle"
            style={{
              animationDelay: `${l.delay}s`,
              animationDuration: `${l.duration}s`,
              transformOrigin: `${(l.col + 0.5) * CELL}px ${(l.row + 0.5) * CELL}px`,
            }}
          />
        ))}
      </g>
    </svg>
  );
}
