import type { AnswerKey, TraitKey } from "./traits";

export type Letterbox = {
  name: string;
  token: string;
  createdAt: FirebaseFirestore.Timestamp | null;
  // 크리스마스 성향 테스트 결과 (없으면 이 기능이 생기기 전에 만들어진 편지함)
  answers?: AnswerKey[];
  traits?: Record<TraitKey, number>;
  typeId?: string;
};

export type OrnamentSize = "sm" | "md" | "lg";

export type Ornament =
  | { type: "sticker"; sticker: string; x: number; y: number; size: OrnamentSize }
  | { type: "drawing"; imageDataUrl: string; x: number; y: number; size: OrnamentSize };

export type Letter = {
  id: string;
  senderName: string;
  themeId: string;
  imageDataUrl: string;
  previewText: string;
  ornament: Ornament | null;
  createdAt: string | null;
};

// 장식은 여러 페이지(꾸미기 화면, 내 트리 관리 화면, 공개 트리 화면, SNS 공유 카드)에서
// 각각 따로 데이터를 불러와 렌더링하는데, 그 순서가 제각각이면 "제일 나중에 단 장식이
// 맨 앞"이라는 규칙이 페이지마다 다르게 보인다. 실제로 장식을 "단 시각"
// (ornamentDecoratedAt) 기준으로 오래된 것 → 최신 것 순으로 정렬해서 반환하면,
// 배열 뒤쪽(= 나중에 단 장식)이 항상 나중에 그려져 맨 앞에 보이도록 통일할 수 있다.
export function sortOrnamentsByDecoratedAt(
  items: { ornament: Ornament | null; ornamentDecoratedAtMs: number }[]
): Ornament[] {
  return items
    .filter((item): item is { ornament: Ornament; ornamentDecoratedAtMs: number } =>
      item.ornament !== null
    )
    .sort((a, b) => a.ornamentDecoratedAtMs - b.ornamentDecoratedAtMs)
    .map((item) => item.ornament);
}

export const ORNAMENT_STICKER_FONT_SIZE: Record<OrnamentSize, string> = {
  sm: "1.25rem",
  md: "1.75rem",
  lg: "2.25rem",
};

export const ORNAMENT_DRAWING_PX: Record<OrnamentSize, number> = {
  sm: 32,
  md: 44,
  lg: 60,
};

export const ORNAMENT_DRAWING_MIME_PREFIX = "data:image/png;base64,";
export const ORNAMENT_DRAWING_MAX_BASE64_LENGTH = 150_000;

export const SLUG_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
export const TOKEN_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
export const SLUG_LENGTH = 8;
export const TOKEN_LENGTH = 32;

export const NAME_MAX_LENGTH = 30;
export const SENDER_NAME_MAX_LENGTH = 20;
export const ANONYMOUS_SENDER_NAME = "이름 모를 산타";

// 편지지 내부 좌표계 (실제 화면 크기와 무관하게 이 기준으로 배치/그리기 계산을 한다)
export const STAGE_WIDTH = 600;
export const STAGE_HEIGHT = 800;

export type LetterTheme = {
  id: string;
  label: string;
  bgFrom: string;
  bgTo: string;
  ink: string;
  lined: boolean;
};

export const LETTER_THEMES: LetterTheme[] = [
  {
    id: "classic",
    label: "클래식",
    bgFrom: "#fffaf0",
    bgTo: "#fbe9c8",
    ink: "#3a2a12",
    lined: true,
  },
  {
    id: "gold",
    label: "골드",
    bgFrom: "#fdf3d8",
    bgTo: "#eec97a",
    ink: "#5b3f0a",
    lined: false,
  },
  {
    id: "night",
    label: "밤하늘",
    bgFrom: "#1c4a3a",
    bgTo: "#0a2820",
    ink: "#f5e6c4",
    lined: false,
  },
  {
    id: "candy",
    label: "캔디",
    bgFrom: "#fff5f5",
    bgTo: "#f7c3c6",
    ink: "#7a1f24",
    lined: true,
  },
];

export const DEFAULT_THEME_ID = LETTER_THEMES[0].id;

export function getTheme(themeId: string | undefined): LetterTheme {
  return (
    LETTER_THEMES.find((theme) => theme.id === themeId) ?? LETTER_THEMES[0]
  );
}

export const STICKERS = [
  "🎄",
  "🎁",
  "⛄",
  "❄️",
  "🕯️",
  "⭐",
  "🍬",
  "💌",
  "🔔",
  "🧦",
  "🎆",
  "🎀",
  "🧳",
  "❤️",
  "✨",
  "🎶",
  "📸",
  "🍪",
];

export const PEN_COLORS = [
  "#2b1d10",
  "#000000",
  "#ffffff",
  "#c1272d",
  "#e0631e",
  "#d9b45a",
  "#f2d31e",
  "#3fa34d",
  "#123b2d",
  "#2f6fb3",
  "#1c9ab8",
  "#6a3fb3",
  "#a13fb3",
  "#d64a9c",
  "#8a5a3a",
  "#8a8f98",
];

export const MAX_STICKERS = 20;
export const MESSAGE_MAX_LENGTH = 600;

// 편지 전체 이미지는 배경이 항상 불투명하게 채워지므로 투명도가 필요 없어
// JPEG로 내보낸다 (같은 그림 기준으로 PNG보다 훨씬 용량이 작다).
export const LETTER_IMAGE_MIME_PREFIX = "data:image/jpeg;base64,";
// Firestore 문서 하나의 최대 크기(1MiB)를 넘지 않도록, 같은 문서에 함께
// 저장되는 트리 장식 그림(ORNAMENT_DRAWING_MAX_BASE64_LENGTH)과 기타 필드를
// 감안한 안전 마진을 두고 정했다.
export const LETTER_IMAGE_MAX_BASE64_LENGTH = 850_000;
export const PREVIEW_TEXT_MAX_LENGTH = 200;
