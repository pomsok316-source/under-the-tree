// 크리스마스 성향 테스트 데이터/로직.
// 재미로 보는 콘텐츠이며, 실제 심리검사나 과학적 진단이 아니다.
// 클라이언트/서버 양쪽에서 동일하게 import해서 쓸 수 있도록 순수 함수/상수만 둔다.

export const TRAIT_KEYS = [
  "warm",
  "social",
  "cozy",
  "exciting",
  "gift",
  "memory",
] as const;

export type TraitKey = (typeof TRAIT_KEYS)[number];

export type AnswerKey = "A" | "B" | "C" | "D";

export type TestAnswerOption = {
  key: AnswerKey;
  text: string;
  weights: Partial<Record<TraitKey, number>>;
};

export type TestQuestion = {
  id: number;
  prompt: string;
  answers: TestAnswerOption[];
};

export const TEST_QUESTIONS: TestQuestion[] = [
  {
    id: 1,
    prompt: "크리스마스 저녁, 가장 끌리는 장면은?",
    answers: [
      { key: "A", text: "따뜻한 이불 속에서 영화 한 편", weights: { cozy: 2, warm: 1 } },
      { key: "B", text: "친구들과 맛있는 음식 먹으며 수다", weights: { social: 2, warm: 1 } },
      { key: "C", text: "예쁜 곳에 가서 사진 찍기", weights: { memory: 2, exciting: 1 } },
      { key: "D", text: "갑자기 떠나는 크리스마스 여행", weights: { exciting: 2, social: 1 } },
    ],
  },
  {
    id: 2,
    prompt: '친구가 갑자기 "오늘 뭐해?"라고 한다면?',
    answers: [
      { key: "A", text: "집에서 쉬려고 했는데?", weights: { cozy: 2, warm: 1 } },
      { key: "B", text: "좋아! 뭐 먹으러 갈까?", weights: { social: 2, exciting: 1 } },
      { key: "C", text: "예쁜 데 찾아보자!", weights: { memory: 2, exciting: 1 } },
      { key: "D", text: "갑자기? 재밌겠다!", weights: { exciting: 2, social: 1 } },
    ],
  },
  {
    id: 3,
    prompt: "크리스마스에 가장 받고 싶은 것은?",
    answers: [
      { key: "A", text: "손편지", weights: { memory: 2, warm: 1 } },
      { key: "B", text: "내가 갖고 싶었던 선물", weights: { gift: 2, exciting: 1 } },
      { key: "C", text: "함께 찍은 사진", weights: { memory: 2, social: 1 } },
      { key: "D", text: "예상하지 못한 깜짝 선물", weights: { exciting: 2, gift: 1 } },
    ],
  },
  {
    id: 4,
    prompt: "트리를 꾸민다면 가장 먼저 고를 것은?",
    answers: [
      { key: "A", text: "따뜻한 전구", weights: { warm: 2, cozy: 1 } },
      { key: "B", text: "귀여운 캐릭터 장식", weights: { gift: 2, cozy: 1 } },
      { key: "C", text: "예쁜 리본", weights: { gift: 2, warm: 1 } },
      { key: "D", text: "특이하고 재미있는 오너먼트", weights: { exciting: 2, memory: 1 } },
    ],
  },
  {
    id: 5,
    prompt: "크리스마스에 친구에게 편지를 쓴다면?",
    answers: [
      { key: "A", text: "평소 말하지 못했던 진심을 쓴다", weights: { warm: 2, memory: 1 } },
      { key: "B", text: "올해 있었던 재미있는 일을 쓴다", weights: { memory: 2, exciting: 1 } },
      { key: "C", text: "앞으로 함께 하고 싶은 일을 쓴다", weights: { social: 2, memory: 1 } },
      { key: "D", text: "짧지만 센스 있게 쓴다", weights: { exciting: 2, gift: 1 } },
    ],
  },
  {
    id: 6,
    prompt: "가장 좋아하는 크리스마스 분위기는?",
    answers: [
      { key: "A", text: "조용하고 따뜻한 분위기", weights: { cozy: 2, warm: 1 } },
      { key: "B", text: "시끌벅적하고 신나는 분위기", weights: { social: 2, exciting: 1 } },
      { key: "C", text: "반짝반짝 예쁜 분위기", weights: { exciting: 2, gift: 1 } },
      { key: "D", text: "눈 내리는 겨울 분위기", weights: { memory: 2, cozy: 1 } },
    ],
  },
  {
    id: 7,
    prompt: "크리스마스 계획을 세울 때 나는?",
    answers: [
      { key: "A", text: "미리 완벽하게 계획한다", weights: { memory: 2, cozy: 1 } },
      { key: "B", text: "대략 정해놓고 상황에 따라 움직인다", weights: { exciting: 2, cozy: 1 } },
      { key: "C", text: "당일 기분에 따라 결정한다", weights: { exciting: 2, social: 1 } },
      { key: "D", text: "계획보다 함께하는 사람이 중요하다", weights: { social: 2, warm: 1 } },
    ],
  },
  {
    id: 8,
    prompt: "친구에게 선물을 고른다면?",
    answers: [
      { key: "A", text: "평소 친구가 갖고 싶다고 했던 것", weights: { gift: 2, memory: 1 } },
      { key: "B", text: "귀엽고 예쁜 것", weights: { gift: 2, cozy: 1 } },
      { key: "C", text: "특별하고 기억에 남을 것", weights: { memory: 2, gift: 1 } },
      { key: "D", text: "직접 만든 것", weights: { gift: 2, warm: 1 } },
    ],
  },
  {
    id: 9,
    prompt: "크리스마스에 가장 남았으면 하는 것은?",
    answers: [
      { key: "A", text: "사진", weights: { memory: 2, exciting: 1 } },
      { key: "B", text: "편지", weights: { memory: 2, warm: 1 } },
      { key: "C", text: "재미있는 이야기", weights: { exciting: 2, memory: 1 } },
      { key: "D", text: "특별했던 경험", weights: { social: 2, exciting: 1 } },
    ],
  },
  {
    id: 10,
    prompt: "갑자기 눈이 엄청 내린다면?",
    answers: [
      { key: "A", text: "창문으로 보면서 따뜻한 음료를 마신다", weights: { cozy: 2, warm: 1 } },
      { key: "B", text: "바로 밖으로 나간다", weights: { exciting: 2, social: 1 } },
      { key: "C", text: "사진부터 찍는다", weights: { memory: 2, exciting: 1 } },
      { key: "D", text: "친구에게 연락해서 만나자고 한다", weights: { social: 2, warm: 1 } },
    ],
  },
  {
    id: 11,
    prompt: "크리스마스에 친구와 함께한다면?",
    answers: [
      { key: "A", text: "맛있는 거 먹기", weights: { cozy: 2, social: 1 } },
      { key: "B", text: "영화 보기", weights: { cozy: 2, warm: 1 } },
      { key: "C", text: "예쁜 곳 돌아다니기", weights: { memory: 2, exciting: 1 } },
      { key: "D", text: "아무 계획 없이 돌아다니기", weights: { exciting: 2, social: 1 } },
    ],
  },
  {
    id: 12,
    prompt: "당신에게 크리스마스란?",
    answers: [
      { key: "A", text: "사랑하는 사람에게 마음을 표현하는 날", weights: { warm: 2, gift: 1 } },
      { key: "B", text: "소중한 사람들과 함께하는 날", weights: { social: 2, warm: 1 } },
      { key: "C", text: "일상에서 잠시 벗어나는 날", weights: { exciting: 2, memory: 1 } },
      { key: "D", text: "나를 위한 작은 선물을 주는 날", weights: { gift: 2, cozy: 1 } },
    ],
  },
];

export type PersonalityType = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  keywords: string[];
};

export const PERSONALITY_TYPES: PersonalityType[] = [
  {
    id: "cozy-homebody",
    name: "포근한 집콕러",
    emoji: "🛋️",
    description: "따뜻한 이불, 맛있는 음식, 좋아하는 사람과 편안한 시간을 보내는 것을 좋아한다.",
    keywords: ["집콕", "영화", "따뜻함", "소소한행복"],
  },
  {
    id: "gift-fairy",
    name: "선물요정",
    emoji: "🎁",
    description: "누군가를 위한 선물을 고르는 순간부터 크리스마스가 시작된다.",
    keywords: ["선물", "서프라이즈", "다정함", "배려"],
  },
  {
    id: "mood-maker",
    name: "분위기메이커",
    emoji: "🥳",
    description: "사람이 모이면 크리스마스 분위기도 두 배가 된다.",
    keywords: ["파티", "친구", "웃음", "에너지"],
  },
  {
    id: "sentimental-writer",
    name: "감성편지러",
    emoji: "💌",
    description: "평소 하지 못했던 말을 크리스마스에는 조금 더 솔직하게 표현한다.",
    keywords: ["편지", "추억", "감성", "진심"],
  },
  {
    id: "tree-artisan",
    name: "트리꾸미기장인",
    emoji: "🎄",
    description: "작은 장식 하나에도 자신의 취향을 담고 꾸미는 것을 좋아한다.",
    keywords: ["꾸미기", "취향", "디테일", "예쁨"],
  },
  {
    id: "spontaneous-snowman",
    name: "즉흥눈사람",
    emoji: "⛄",
    description: "정해진 계획보다 그날 재미있는 일을 찾아 움직이는 것을 좋아한다.",
    keywords: ["즉흥", "여행", "새로운경험", "모험"],
  },
  {
    id: "little-joys",
    name: "소소한행복러",
    emoji: "🍪",
    description: "특별한 곳에 가지 않아도 맛있는 음식과 소중한 사람이 있으면 충분하다.",
    keywords: ["맛있는거", "소확행", "편안함", "일상"],
  },
  {
    id: "dreamy-tree",
    name: "크리스마스꿈나무",
    emoji: "✨",
    description: "반짝이는 것, 설레는 것, 특별하고 동화 같은 순간을 좋아한다.",
    keywords: ["로맨틱", "판타지", "설렘", "특별함"],
  },
];

export function getPersonalityType(typeId: string): PersonalityType {
  return PERSONALITY_TYPES.find((t) => t.id === typeId) ?? PERSONALITY_TYPES[0];
}

// 두 성향 축(순서 무관)을 정규화된 키 문자열로 변환한다 (예: "cozy|warm").
export function pairKey(a: TraitKey, b: TraitKey): string {
  const ia = TRAIT_KEYS.indexOf(a);
  const ib = TRAIT_KEYS.indexOf(b);
  return ia <= ib ? `${a}|${b}` : `${b}|${a}`;
}

// 상위 2개 축 조합 -> 8개 타입 중 하나. 15개 조합을 모두 커버한다.
const TRAIT_PAIR_TO_TYPE: Record<string, string> = {
  [pairKey("warm", "cozy")]: "cozy-homebody",
  [pairKey("social", "cozy")]: "cozy-homebody",
  [pairKey("warm", "gift")]: "gift-fairy",
  [pairKey("social", "gift")]: "gift-fairy",
  [pairKey("social", "exciting")]: "mood-maker",
  [pairKey("warm", "social")]: "mood-maker",
  [pairKey("warm", "memory")]: "sentimental-writer",
  [pairKey("social", "memory")]: "sentimental-writer",
  [pairKey("gift", "memory")]: "sentimental-writer",
  [pairKey("cozy", "gift")]: "tree-artisan",
  [pairKey("cozy", "exciting")]: "tree-artisan",
  [pairKey("exciting", "memory")]: "spontaneous-snowman",
  [pairKey("cozy", "memory")]: "little-joys",
  [pairKey("exciting", "gift")]: "dreamy-tree",
  [pairKey("warm", "exciting")]: "dreamy-tree",
};

export function resolveTypeId(top: [TraitKey, TraitKey]): string {
  return TRAIT_PAIR_TO_TYPE[pairKey(top[0], top[1])] ?? PERSONALITY_TYPES[0].id;
}

export function scoreAnswers(answers: AnswerKey[]): Record<TraitKey, number> {
  const raw: Record<TraitKey, number> = {
    warm: 0,
    social: 0,
    cozy: 0,
    exciting: 0,
    gift: 0,
    memory: 0,
  };

  TEST_QUESTIONS.forEach((question, i) => {
    const answerKey = answers[i];
    const option = question.answers.find((a) => a.key === answerKey);
    if (!option) return;
    for (const trait of TRAIT_KEYS) {
      raw[trait] += option.weights[trait] ?? 0;
    }
  });

  return raw;
}

// 문항 데이터에서 각 축의 이론상 최소/최대 합계를 계산해 0~100으로 정규화한다.
function computeTraitRanges(): Record<TraitKey, { min: number; max: number }> {
  const ranges: Record<TraitKey, { min: number; max: number }> = {
    warm: { min: 0, max: 0 },
    social: { min: 0, max: 0 },
    cozy: { min: 0, max: 0 },
    exciting: { min: 0, max: 0 },
    gift: { min: 0, max: 0 },
    memory: { min: 0, max: 0 },
  };

  for (const question of TEST_QUESTIONS) {
    for (const trait of TRAIT_KEYS) {
      const weightsForTrait = question.answers.map((a) => a.weights[trait] ?? 0);
      ranges[trait].min += Math.min(...weightsForTrait);
      ranges[trait].max += Math.max(...weightsForTrait);
    }
  }

  return ranges;
}

const TRAIT_RANGES = computeTraitRanges();

export function normalizeScores(raw: Record<TraitKey, number>): Record<TraitKey, number> {
  const normalized = {} as Record<TraitKey, number>;
  for (const trait of TRAIT_KEYS) {
    const { min, max } = TRAIT_RANGES[trait];
    const span = Math.max(1, max - min);
    const value = ((raw[trait] - min) / span) * 100;
    normalized[trait] = Math.round(Math.min(100, Math.max(0, value)));
  }
  return normalized;
}

export function getTopTwoTraits(scores: Record<TraitKey, number>): [TraitKey, TraitKey] {
  const sorted = [...TRAIT_KEYS].sort((a, b) => {
    const diff = scores[b] - scores[a];
    if (diff !== 0) return diff;
    return TRAIT_KEYS.indexOf(a) - TRAIT_KEYS.indexOf(b);
  });
  return [sorted[0], sorted[1]];
}

export function isValidAnswerSet(answers: unknown): answers is AnswerKey[] {
  return (
    Array.isArray(answers) &&
    answers.length === TEST_QUESTIONS.length &&
    answers.every((a) => a === "A" || a === "B" || a === "C" || a === "D")
  );
}

export function resolveResult(answers: AnswerKey[]): {
  scores: Record<TraitKey, number>;
  typeId: string;
} {
  const scores = normalizeScores(scoreAnswers(answers));
  const typeId = resolveTypeId(getTopTwoTraits(scores));
  return { scores, typeId };
}
