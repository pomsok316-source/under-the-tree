"use server";

import { customAlphabet } from "nanoid";
import { FieldValue } from "firebase-admin/firestore";
import { getDb } from "@/lib/firebaseAdmin";
import {
  ANONYMOUS_SENDER_NAME,
  DEFAULT_THEME_ID,
  LETTER_IMAGE_MAX_BASE64_LENGTH,
  LETTER_IMAGE_MIME_PREFIX,
  LETTER_THEMES,
  NAME_MAX_LENGTH,
  ORNAMENT_DRAWING_MAX_BASE64_LENGTH,
  ORNAMENT_DRAWING_MIME_PREFIX,
  PREVIEW_TEXT_MAX_LENGTH,
  SENDER_NAME_MAX_LENGTH,
  SLUG_ALPHABET,
  SLUG_LENGTH,
  sortOrnamentsByDecoratedAt,
  STICKERS,
  TOKEN_ALPHABET,
  TOKEN_LENGTH,
  type Ornament,
  type OrnamentSize,
} from "@/lib/letterbox";
import { isValidAnswerSet, resolveResult, type AnswerKey } from "@/lib/traits";
import { computeCompatibility, type CompatibilityResult } from "@/lib/compatibility";

const generateSlug = customAlphabet(SLUG_ALPHABET, SLUG_LENGTH);
const generateToken = customAlphabet(TOKEN_ALPHABET, TOKEN_LENGTH);

export type CreateLetterboxState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | { status: "success"; slug: string; token: string; name: string };

export async function createLetterboxAction(
  _prevState: CreateLetterboxState,
  formData: FormData
): Promise<CreateLetterboxState> {
  const name = String(formData.get("name") ?? "").trim();
  const answers = String(formData.get("answers") ?? "").split(",") as AnswerKey[];

  if (!name) {
    return { status: "error", error: "이름을 입력해주세요." };
  }
  if (name.length > NAME_MAX_LENGTH) {
    return {
      status: "error",
      error: `이름은 ${NAME_MAX_LENGTH}자 이내로 입력해주세요.`,
    };
  }
  if (!isValidAnswerSet(answers)) {
    return { status: "error", error: "성향 테스트를 먼저 완료해주세요." };
  }

  const { scores, typeId } = resolveResult(answers);

  const db = getDb();
  const letterboxes = db.collection("letterboxes");

  let slug = generateSlug();
  if ((await letterboxes.doc(slug).get()).exists) {
    slug = generateSlug();
  }
  const token = generateToken();

  await letterboxes.doc(slug).set({
    name,
    token,
    createdAt: FieldValue.serverTimestamp(),
    answers,
    traits: scores,
    typeId,
  });

  return { status: "success", slug, token, name };
}

export type SendLetterState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | {
      status: "success";
      letterCount: number;
      themeIds: string[];
      ornaments: Ornament[];
      newLetterId: string;
    };

export async function sendLetterAction(
  _prevState: SendLetterState,
  formData: FormData
): Promise<SendLetterState> {
  const slug = String(formData.get("slug") ?? "").trim();
  const senderName = String(formData.get("senderName") ?? "")
    .trim()
    .slice(0, SENDER_NAME_MAX_LENGTH);
  const themeIdRaw = String(formData.get("theme") ?? "");
  const image = String(formData.get("image") ?? "").trim();
  const previewText = String(formData.get("previewText") ?? "")
    .trim()
    .slice(0, PREVIEW_TEXT_MAX_LENGTH);
  const hasContent = String(formData.get("hasContent") ?? "") === "true";

  if (!slug) {
    return { status: "error", error: "잘못된 요청입니다." };
  }
  if (!hasContent) {
    return {
      status: "error",
      error: "편지지에 글씨나 그림, 스티커 중 하나는 담아주세요.",
    };
  }
  if (!image.startsWith(LETTER_IMAGE_MIME_PREFIX)) {
    return { status: "error", error: "편지 이미지 형식이 올바르지 않습니다." };
  }
  if (image.length > LETTER_IMAGE_MAX_BASE64_LENGTH) {
    return {
      status: "error",
      error: "편지 용량이 너무 커요. 그림을 조금 더 단순하게 그려주세요.",
    };
  }

  const themeId = LETTER_THEMES.some((theme) => theme.id === themeIdRaw)
    ? themeIdRaw
    : DEFAULT_THEME_ID;

  const db = getDb();
  const boxRef = db.collection("letterboxes").doc(slug);
  const boxSnap = await boxRef.get();
  if (!boxSnap.exists) {
    return { status: "error", error: "존재하지 않는 편지함입니다." };
  }

  const newLetterRef = await boxRef.collection("letters").add({
    senderName: senderName || ANONYMOUS_SENDER_NAME,
    themeId,
    imageDataUrl: image,
    previewText,
    createdAt: FieldValue.serverTimestamp(),
  });

  const lettersSnap = await boxRef
    .collection("letters")
    .orderBy("createdAt", "asc")
    .select("themeId", "ornament", "ornamentDecoratedAt")
    .get();
  const themeIds = lettersSnap.docs.map(
    (doc) => (doc.data().themeId as string | undefined) ?? DEFAULT_THEME_ID
  );
  const ornaments = sortOrnamentsByDecoratedAt(
    lettersSnap.docs.map((doc) => ({
      ornament: (doc.data().ornament as Ornament | undefined) ?? null,
      ornamentDecoratedAtMs:
        (
          doc.data().ornamentDecoratedAt as
            | FirebaseFirestore.Timestamp
            | undefined
        )?.toMillis() ?? 0,
    }))
  );

  return {
    status: "success",
    letterCount: themeIds.length,
    themeIds,
    ornaments,
    newLetterId: newLetterRef.id,
  };
}

export type DecorateTreeState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | { status: "success" };

export async function decorateTreeAction(
  _prevState: DecorateTreeState,
  formData: FormData
): Promise<DecorateTreeState> {
  const slug = String(formData.get("slug") ?? "").trim();
  const letterId = String(formData.get("letterId") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const x = Number(formData.get("x"));
  const y = Number(formData.get("y"));
  const sizeRaw = String(formData.get("size") ?? "md");
  const size: OrnamentSize = sizeRaw === "sm" || sizeRaw === "lg" ? sizeRaw : "md";

  if (!slug || !letterId) {
    return { status: "error", error: "잘못된 요청입니다." };
  }
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 100 || y < 0 || y > 100) {
    return { status: "error", error: "장식 위치가 올바르지 않습니다." };
  }

  const db = getDb();
  const letterRef = db
    .collection("letterboxes")
    .doc(slug)
    .collection("letters")
    .doc(letterId);
  const letterSnap = await letterRef.get();
  if (!letterSnap.exists) {
    return { status: "error", error: "존재하지 않는 선물입니다." };
  }
  if (letterSnap.data()?.ornament) {
    return { status: "error", error: "이미 트리에 장식을 달았어요." };
  }

  let ornament: Ornament;
  if (type === "sticker") {
    const sticker = String(formData.get("sticker") ?? "");
    if (!STICKERS.includes(sticker)) {
      return { status: "error", error: "올바르지 않은 스티커입니다." };
    }
    ornament = { type: "sticker", sticker, x, y, size };
  } else if (type === "drawing") {
    const image = String(formData.get("image") ?? "").trim();
    if (!image.startsWith(ORNAMENT_DRAWING_MIME_PREFIX)) {
      return { status: "error", error: "그림 형식이 올바르지 않습니다." };
    }
    if (image.length > ORNAMENT_DRAWING_MAX_BASE64_LENGTH) {
      return {
        status: "error",
        error: "그림 용량이 너무 커요. 더 단순하게 그려주세요.",
      };
    }
    ornament = { type: "drawing", imageDataUrl: image, x, y, size };
  } else {
    return { status: "error", error: "잘못된 요청입니다." };
  }

  await letterRef.update({
    ornament,
    ornamentDecoratedAt: FieldValue.serverTimestamp(),
  });

  return { status: "success" };
}

export type CompatibilityDisplayResult = CompatibilityResult & {
  recipientName: string;
  friendTypeId: string;
};

export type CompatibilityState =
  | { status: "idle" }
  | { status: "error"; error: string }
  | { status: "success"; result: CompatibilityDisplayResult };

export async function computeCompatibilityAction(
  _prevState: CompatibilityState,
  formData: FormData
): Promise<CompatibilityState> {
  const slug = String(formData.get("slug") ?? "").trim();
  const friendAnswers = String(formData.get("answers") ?? "").split(",") as AnswerKey[];

  if (!slug) {
    return { status: "error", error: "잘못된 요청입니다." };
  }
  if (!isValidAnswerSet(friendAnswers)) {
    return { status: "error", error: "테스트를 먼저 완료해주세요." };
  }

  const db = getDb();
  const boxSnap = await db.collection("letterboxes").doc(slug).get();
  if (!boxSnap.exists) {
    return { status: "error", error: "존재하지 않는 편지함입니다." };
  }

  const box = boxSnap.data() as {
    name: string;
    answers?: AnswerKey[];
    traits?: Record<string, number>;
  };

  if (!box.answers || !box.traits) {
    return {
      status: "error",
      error: "이 편지함은 아직 궁합 테스트를 지원하지 않아요.",
    };
  }

  const ownerAnswers = box.answers;
  const ownerScores = box.traits as Parameters<typeof computeCompatibility>[0];
  const { scores: friendScores, typeId: friendTypeId } = resolveResult(friendAnswers);

  const result = computeCompatibility(ownerScores, friendScores, ownerAnswers, friendAnswers);

  return {
    status: "success",
    result: { ...result, recipientName: box.name, friendTypeId },
  };
}
