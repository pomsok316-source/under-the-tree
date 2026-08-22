// 크리스마스 궁합 계산/문구 데이터. traits.ts와 마찬가지로 순수 함수/상수만 둔다.

import {
  TEST_QUESTIONS,
  TRAIT_KEYS,
  pairKey,
  type AnswerKey,
  type TraitKey,
} from "./traits";

export type CompatibilityBand = {
  min: number;
  max: number;
  label: string;
};

export const COMPATIBILITY_BANDS: CompatibilityBand[] = [
  { min: 90, max: 100, label: "운명적인 크리스마스" },
  { min: 75, max: 89, label: "찰떡 크리스마스" },
  { min: 55, max: 74, label: "반전 크리스마스" },
  { min: 0, max: 54, label: "정반대 크리스마스" },
];

export function resolveBand(percent: number): CompatibilityBand {
  return (
    COMPATIBILITY_BANDS.find((b) => percent >= b.min && percent <= b.max) ??
    COMPATIBILITY_BANDS[COMPATIBILITY_BANDS.length - 1]
  );
}

const ONE_LINERS: Record<string, string> = {
  "운명적인 크리스마스": "이 정도면 크리스마스가 두 사람을 위해 준비된 것 같아요.",
  "찰떡 크리스마스": "두 사람이 함께라면 어떤 크리스마스든 잘 어울릴 것 같아요.",
  "반전 크리스마스": "다르지만 그래서 더 재미있는 크리스마스를 만들 두 사람이에요.",
  "정반대 크리스마스": "정반대라서 오히려 서로에게 새로운 크리스마스를 보여줄 수 있어요.",
};

export type Decoration = { id: string; emoji: string; label: string };

const DECORATIONS: Record<string, Decoration> = {
  candle: { id: "candle", emoji: "🕯️", label: "촛불" },
  "gift-box": { id: "gift-box", emoji: "🎁", label: "선물상자" },
  fireworks: { id: "fireworks", emoji: "🎆", label: "별폭죽" },
  snowflake: { id: "snowflake", emoji: "❄️", label: "눈꽃" },
  ribbon: { id: "ribbon", emoji: "🎀", label: "리본" },
  suitcase: { id: "suitcase", emoji: "🧳", label: "여행가방" },
  heart: { id: "heart", emoji: "❤️", label: "하트" },
  "sparkle-ornament": { id: "sparkle-ornament", emoji: "✨", label: "반짝이는 오너먼트" },
  bell: { id: "bell", emoji: "🔔", label: "방울" },
  letter: { id: "letter", emoji: "💌", label: "편지" },
  carol: { id: "carol", emoji: "🎶", label: "캐럴" },
  stocking: { id: "stocking", emoji: "🧦", label: "크리스마스 양말" },
  polaroid: { id: "polaroid", emoji: "📸", label: "폴라로이드" },
  snowman: { id: "snowman", emoji: "⛄", label: "눈사람" },
  cookie: { id: "cookie", emoji: "🍪", label: "쿠키" },
};

export const DECORATIONS_BY_ID = DECORATIONS;

// 두 사람의 평균 축 조합 -> 어울리는 장식. 15개 조합 전부를 커버한다.
const TRAIT_PAIR_TO_DECORATION: Record<string, string> = {
  [pairKey("cozy", "warm")]: "candle",
  [pairKey("memory", "gift")]: "gift-box",
  [pairKey("social", "exciting")]: "fireworks",
  [pairKey("memory", "cozy")]: "snowflake",
  [pairKey("gift", "warm")]: "ribbon",
  [pairKey("exciting", "memory")]: "suitcase",
  [pairKey("social", "warm")]: "heart",
  [pairKey("exciting", "gift")]: "sparkle-ornament",
  [pairKey("warm", "exciting")]: "bell",
  [pairKey("warm", "memory")]: "letter",
  [pairKey("social", "cozy")]: "carol",
  [pairKey("social", "gift")]: "stocking",
  [pairKey("social", "memory")]: "polaroid",
  [pairKey("cozy", "exciting")]: "snowman",
  [pairKey("cozy", "gift")]: "cookie",
};

export function pickDecoration(
  scoresA: Record<TraitKey, number>,
  scoresB: Record<TraitKey, number>
): Decoration {
  const combined = {} as Record<TraitKey, number>;
  for (const trait of TRAIT_KEYS) {
    combined[trait] = (scoresA[trait] + scoresB[trait]) / 2;
  }
  const sorted = [...TRAIT_KEYS].sort((a, b) => {
    const diff = combined[b] - combined[a];
    if (diff !== 0) return diff;
    return TRAIT_KEYS.indexOf(a) - TRAIT_KEYS.indexOf(b);
  });
  const key = pairKey(sorted[0], sorted[1]);
  const decorationId = TRAIT_PAIR_TO_DECORATION[key] ?? "gift-box";
  return DECORATIONS[decorationId];
}

// 문항 + 같은 답변 조합 -> 공통점 문장 (가장 구체적인 매칭이라 우선순위가 가장 높다)
const SAME_ANSWER_TEMPLATES: Record<string, string> = {
  "1:A": "둘 다 연말에는 집에서 영화를 보는 걸 좋아해요.",
  "1:B": "둘 다 크리스마스에는 친구들과 왁자지껄한 시간을 보내고 싶어 해요.",
  "1:C": "둘 다 예쁜 크리스마스 풍경을 사진으로 남기고 싶어 해요.",
  "1:D": "둘 다 갑자기 떠나는 크리스마스 여행에 마음이 끌려요.",
  "2:A": "둘 다 갑자기 약속이 생기면 집에서 쉬고 싶은 마음이 먼저 들어요.",
  "2:B": "둘 다 먹으러 가자는 제안에 바로 응할 준비가 되어있어요.",
  "2:C": "둘 다 예쁜 곳을 찾아다니는 걸 좋아해요.",
  "2:D": "둘 다 즉흥적인 제안을 반기는 편이에요.",
  "3:A": "둘 다 크리스마스엔 정성 담긴 손편지를 받고 싶어 해요.",
  "3:B": "둘 다 갖고 싶었던 선물을 받는 순간을 기대해요.",
  "3:C": "둘 다 함께 찍은 사진을 소중하게 생각해요.",
  "3:D": "둘 다 예상 못한 깜짝 선물에 설레요.",
  "4:A": "둘 다 트리엔 따뜻한 전구가 먼저라고 생각해요.",
  "4:B": "둘 다 귀여운 캐릭터 장식에 눈이 가요.",
  "4:C": "둘 다 예쁜 리본으로 트리를 꾸미고 싶어 해요.",
  "4:D": "둘 다 특이하고 재미있는 오너먼트를 찾는 걸 좋아해요.",
  "5:A": "둘 다 크리스마스엔 평소 못했던 진심을 편지에 담고 싶어 해요.",
  "5:B": "둘 다 편지에 올해의 재미있었던 이야기를 담고 싶어 해요.",
  "5:C": "둘 다 앞으로 함께 하고 싶은 일을 편지에 적고 싶어 해요.",
  "5:D": "둘 다 짧지만 센스 있는 편지를 쓰는 걸 좋아해요.",
  "6:A": "둘 다 조용하고 따뜻한 크리스마스 분위기를 좋아해요.",
  "6:B": "둘 다 시끌벅적하고 신나는 분위기를 좋아해요.",
  "6:C": "둘 다 반짝반짝 예쁜 분위기에 마음을 뺏겨요.",
  "6:D": "둘 다 눈 내리는 겨울 분위기를 좋아해요.",
  "7:A": "둘 다 크리스마스 계획은 미리 완벽하게 세우는 편이에요.",
  "7:B": "둘 다 대략만 정해두고 상황에 맞춰 움직이는 편이에요.",
  "7:C": "둘 다 당일 기분에 따라 움직이는 걸 좋아해요.",
  "7:D": "둘 다 계획보다 누구와 함께하는지를 더 중요하게 생각해요.",
  "8:A": "둘 다 선물을 고를 때 상대방의 취향을 중요하게 생각해요.",
  "8:B": "둘 다 귀엽고 예쁜 선물을 고르는 걸 좋아해요.",
  "8:C": "둘 다 특별하고 기억에 남을 선물을 주고 싶어 해요.",
  "8:D": "둘 다 정성이 담긴 손수 만든 선물을 좋아해요.",
  "9:A": "둘 다 크리스마스엔 사진이 가장 오래 남기를 바라요.",
  "9:B": "둘 다 크리스마스엔 편지가 가장 오래 남기를 바라요.",
  "9:C": "둘 다 재미있었던 이야기로 크리스마스를 기억하고 싶어 해요.",
  "9:D": "둘 다 특별했던 경험이 크리스마스를 오래 남게 한다고 생각해요.",
  "10:A": "둘 다 눈이 내리면 따뜻한 음료부터 챙겨요.",
  "10:B": "둘 다 갑자기 내리는 눈을 보면 밖으로 나가고 싶어 해요.",
  "10:C": "둘 다 눈이 내리면 사진부터 찍고 봐요.",
  "10:D": "둘 다 눈이 내리면 친구부터 떠올라요.",
  "11:A": "둘 다 함께라면 맛있는 걸 먹는 시간이 제일 좋아요.",
  "11:B": "둘 다 함께 영화 보는 시간을 좋아해요.",
  "11:C": "둘 다 예쁜 곳을 함께 돌아다니고 싶어 해요.",
  "11:D": "둘 다 계획 없이 돌아다니는 것도 즐거워해요.",
  "12:A": "둘 다 크리스마스를 마음을 표현하는 날이라고 생각해요.",
  "12:B": "둘 다 소중한 사람들과 함께하는 게 크리스마스의 전부라고 생각해요.",
  "12:C": "둘 다 크리스마스를 일상에서 벗어나는 특별한 날로 여겨요.",
  "12:D": "둘 다 자신에게 작은 선물을 주는 날이라고 생각해요.",
};

// 특정 문항에서 답이 갈려도, 두 사람 모두 어떤 축이 높으면 쓰는 보강용 공통점 문장
const TRAIT_HIGH_TEMPLATES: Record<TraitKey, string> = {
  warm: "둘 다 마음을 표현하는 것을 중요하게 생각해요.",
  social: "둘 다 사람들과 함께하는 시간에서 에너지를 얻어요.",
  cozy: "둘 다 편안하고 아늑한 분위기를 좋아해요.",
  exciting: "둘 다 새롭고 즉흥적인 순간을 즐겨요.",
  gift: "둘 다 선물을 고를 때 진심을 담으려고 해요.",
  memory: "둘 다 크리스마스의 분위기와 추억을 중요하게 생각해요.",
};

const GENERIC_COMMONALITIES = [
  "둘 다 크리스마스를 진심으로 기다리고 있어요.",
  "둘 다 이 계절의 분위기를 좋아해요.",
  "둘 다 함께 보내는 크리스마스를 기대하고 있어요.",
];

const TRAIT_HIGH_THRESHOLD = 60;

export function pickCommonalities(
  scoresA: Record<TraitKey, number>,
  scoresB: Record<TraitKey, number>,
  answersA: AnswerKey[],
  answersB: AnswerKey[]
): string[] {
  const picked: string[] = [];

  TEST_QUESTIONS.forEach((question, i) => {
    if (picked.length >= 3) return;
    if (answersA[i] && answersA[i] === answersB[i]) {
      const sentence = SAME_ANSWER_TEMPLATES[`${question.id}:${answersA[i]}`];
      if (sentence && !picked.includes(sentence)) picked.push(sentence);
    }
  });

  if (picked.length < 3) {
    const sortedTraits = [...TRAIT_KEYS].sort(
      (a, b) => scoresA[b] + scoresB[b] - (scoresA[a] + scoresB[a])
    );
    for (const trait of sortedTraits) {
      if (picked.length >= 3) break;
      if (scoresA[trait] >= TRAIT_HIGH_THRESHOLD && scoresB[trait] >= TRAIT_HIGH_THRESHOLD) {
        const sentence = TRAIT_HIGH_TEMPLATES[trait];
        if (!picked.includes(sentence)) picked.push(sentence);
      }
    }
  }

  for (const sentence of GENERIC_COMMONALITIES) {
    if (picked.length >= 3) break;
    if (!picked.includes(sentence)) picked.push(sentence);
  }

  return picked.slice(0, 3);
}

const TRAIT_DIFFERENCE_TEMPLATES: Record<TraitKey, string> = {
  warm: "한 명은 마음을 적극적으로 표현하는 편이고, 한 명은 마음속에 담아두는 편이에요.",
  social: "한 명은 조용한 시간을 좋아하고, 한 명은 친구들과 함께하는 시간을 좋아해요.",
  cozy: "한 명은 집에서 편안하게 보내는 걸 좋아하고, 한 명은 밖에서 활동적으로 보내는 걸 좋아해요.",
  exciting: "한 명은 미리 계획하는 편이고, 한 명은 즉흥적인 편이에요.",
  gift: "한 명은 실용적인 선물을 좋아하고, 한 명은 특별하고 의미 있는 선물을 좋아해요.",
  memory: "한 명은 순간을 기록으로 남기는 걸 중요하게 생각하고, 한 명은 그 순간 자체를 즐기는 걸 중요하게 생각해요.",
};

export function pickDifference(
  scoresA: Record<TraitKey, number>,
  scoresB: Record<TraitKey, number>
): string {
  const sorted = [...TRAIT_KEYS].sort((a, b) => {
    const diff = Math.abs(scoresB[b] - scoresA[b]) - Math.abs(scoresB[a] - scoresA[a]);
    if (diff !== 0) return diff;
    return TRAIT_KEYS.indexOf(a) - TRAIT_KEYS.indexOf(b);
  });
  return TRAIT_DIFFERENCE_TEMPLATES[sorted[0]];
}

export type CompatibilityResult = {
  percent: number;
  bandLabel: string;
  commonalities: string[];
  difference: string;
  decoration: Decoration;
  oneLiner: string;
};

export function computeCompatibility(
  scoresA: Record<TraitKey, number>,
  scoresB: Record<TraitKey, number>,
  answersA: AnswerKey[],
  answersB: AnswerKey[]
): CompatibilityResult {
  let similaritySum = 0;
  for (const trait of TRAIT_KEYS) {
    similaritySum += 100 - Math.abs(scoresA[trait] - scoresB[trait]);
  }
  const base = similaritySum / TRAIT_KEYS.length;

  let sameAnswerCount = 0;
  for (let i = 0; i < TEST_QUESTIONS.length; i++) {
    if (answersA[i] && answersA[i] === answersB[i]) sameAnswerCount++;
  }
  const bonus = Math.min(sameAnswerCount, 5);

  const percent = Math.min(100, Math.max(0, Math.round(base + bonus)));
  const band = resolveBand(percent);

  return {
    percent,
    bandLabel: band.label,
    commonalities: pickCommonalities(scoresA, scoresB, answersA, answersB),
    difference: pickDifference(scoresA, scoresB),
    decoration: pickDecoration(scoresA, scoresB),
    oneLiner: ONE_LINERS[band.label],
  };
}
