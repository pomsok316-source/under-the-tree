import { DEFAULT_THEME_ID } from "./letterbox";

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

export type GiftBoxLayout = { themeId: string; rotation: number; lift: number };

export function buildGiftBoxLayout(count: number, themeIds: string[]): GiftBoxLayout[] {
  return Array.from({ length: count }, (_, i) => ({
    themeId: themeIds[i] ?? DEFAULT_THEME_ID,
    rotation: Math.round(pseudoRandom(i * 17.31 + 3) * 16 - 8),
    lift: Math.round(pseudoRandom(i * 44.7 + 9) * 6),
  }));
}
