"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { sendLetterAction, type SendLetterState } from "@/app/actions";
import GiftTreeScene from "./GiftTreeScene";
import TreeDecorator from "./TreeDecorator";
import {
  DEFAULT_THEME_ID,
  LETTER_THEMES,
  MAX_STICKERS,
  MESSAGE_MAX_LENGTH,
  PEN_COLORS,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  STICKERS,
  getTheme,
  type Ornament,
} from "@/lib/letterbox";

const initialState: SendLetterState = { status: "idle" };

// 편지지 위에서 글씨가 실제로 놓이는 영역 (줄 간격도 배경의 줄무늬와 맞춘다)
const MESSAGE_AREA = { x: 40, y: 90, width: 520, height: 680 };
const MESSAGE_FONT_SIZE = 30;
const MESSAGE_LINE_HEIGHT = 42;

function stopPD(e: React.PointerEvent) {
  e.stopPropagation();
}

// 모바일에서 그림을 그리거나 요소를 드래그하는 동안 페이지 자체가
// 같이 스크롤되지 않도록, 터치가 지속되는 동안 body 스크롤을 잠근다.
// (touch-action:none만으로는 일부 모바일 브라우저/인앱 브라우저에서
// 스크롤이 완전히 막히지 않는 경우가 있어 보조 수단으로 사용한다.)
function lockPageScroll() {
  document.body.style.overflow = "hidden";
}
function unlockPageScroll() {
  document.body.style.overflow = "";
}

type StickerItem = {
  id: string;
  x: number;
  y: number;
  size: number;
  sticker: string;
};

function newId() {
  return Math.random().toString(36).slice(2, 10);
}

// 캔버스에 종이 질감(섬유 알갱이 + 가장자리 비네트)을 얹어, 저장되는
// 편지 이미지도 화면 미리보기와 마찬가지로 종이처럼 보이게 한다.
function drawPaperTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) {
  const tileSize = 140;
  const tile = document.createElement("canvas");
  tile.width = tileSize;
  tile.height = tileSize;
  const tileCtx = tile.getContext("2d");
  if (tileCtx) {
    const imageData = tileCtx.createImageData(tileSize, tileSize);
    for (let i = 0; i < imageData.data.length; i += 4) {
      const gray = 210 + Math.floor(Math.random() * 45);
      imageData.data[i] = gray;
      imageData.data[i + 1] = gray;
      imageData.data[i + 2] = gray;
      imageData.data[i + 3] = 255;
    }
    tileCtx.putImageData(imageData, 0, 0);
    const pattern = ctx.createPattern(tile, "repeat");
    if (pattern) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  const vignette = ctx.createRadialGradient(
    width / 2,
    height / 2,
    height * 0.35,
    width / 2,
    height / 2,
    height * 0.75
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.1)");
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  for (const rawLine of text.split("\n")) {
    if (rawLine === "") {
      lines.push("");
      continue;
    }
    let current = "";
    for (const ch of rawLine) {
      const test = current + ch;
      if (current !== "" && ctx.measureText(test).width > maxWidth) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export default function LetterPaperEditor({
  slug,
  recipientName,
  recommendedOrnament = null,
}: {
  slug: string;
  recipientName: string;
  recommendedOrnament?: { emoji: string; label: string } | null;
}) {
  const [state, formAction, pending] = useActionState(
    sendLetterAction,
    initialState
  );

  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [drawModalOpen, setDrawModalOpen] = useState(false);
  const [drawTool, setDrawTool] = useState<"pen" | "eraser">("pen");
  const [penColor, setPenColor] = useState(getTheme(DEFAULT_THEME_ID).ink);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [message, setMessage] = useState("");
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [attachedOrnament, setAttachedOrnament] = useState<Ornament | null>(null);
  // 편지지는 항상 STAGE_WIDTH x STAGE_HEIGHT 고정 좌표계로 그려지고,
  // 화면에 보이는 실제 크기에 맞춰 이 비율만큼 축소해서 렌더링한다.
  // (요소 위치/드래그 계산이 화면 크기와 무관하게 항상 정확하도록)
  const [scale, setScale] = useState(280 / STAGE_WIDTH);
  // 그림 팝업 안에서 편지지를 얼마나 확대해 보여줄지 (사용 가능한 화면 크기에 맞춰 계산됨)
  const [modalScale, setModalScale] = useState(0);

  const theme = getTheme(themeId);

  const outerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // 실제 그림 데이터를 담고 있는, 화면에 그려지지 않는 저장용 캔버스.
  // 편지지 위 미리보기 캔버스와 그림 팝업의 캔버스가 모두 이 데이터를 공유한다.
  const inkRef = useRef<HTMLCanvasElement | null>(null);
  const modalCanvasRef = useRef<HTMLCanvasElement>(null);
  const modalAreaRef = useRef<HTMLDivElement>(null);
  const fontProbeRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);
  const hasContentInputRef = useRef<HTMLInputElement>(null);

  const drawingStateRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const update = () => setScale(el.getBoundingClientRect().width / STAGE_WIDTH);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 그림 팝업이 열려있는 동안에는 한 번만 스크롤을 잠그고, 닫힐 때 한 번만
  // 풀어준다. (스트로크마다 잠갔다 풀었다 하면 스크롤바가 계속 나타났다
  // 사라졌다 해서 화면이 흔들린다.)
  useEffect(() => {
    if (!drawModalOpen) return;
    lockPageScroll();
    return () => unlockPageScroll();
  }, [drawModalOpen]);

  // 팝업을 열 때 기존에 그려둔 그림을 팝업 캔버스에 옮겨온다.
  useEffect(() => {
    if (!drawModalOpen) return;
    const modalCanvas = modalCanvasRef.current;
    const modalCtx = modalCanvas?.getContext("2d");
    if (!modalCanvas || !modalCtx) return;
    modalCtx.clearRect(0, 0, modalCanvas.width, modalCanvas.height);
    if (inkRef.current) modalCtx.drawImage(inkRef.current, 0, 0);
  }, [drawModalOpen]);

  // 그림 팝업이 화면에 꽉 차게 보이도록, 사용 가능한 영역에 맞춘 배율을 구한다.
  useEffect(() => {
    if (!drawModalOpen) return;
    const el = modalAreaRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      setModalScale(Math.min(rect.width / STAGE_WIDTH, rect.height / STAGE_HEIGHT));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [drawModalOpen]);

  function getInk(): HTMLCanvasElement {
    if (!inkRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = STAGE_WIDTH;
      canvas.height = STAGE_HEIGHT;
      inkRef.current = canvas;
    }
    return inkRef.current;
  }

  // 저장용 그림 데이터를 편지지 위 미리보기 캔버스에 반영한다.
  function syncPreview() {
    const preview = canvasRef.current;
    const ctx = preview?.getContext("2d");
    if (!preview || !ctx) return;
    ctx.clearRect(0, 0, preview.width, preview.height);
    if (inkRef.current) ctx.drawImage(inkRef.current, 0, 0);
  }

  // ---------- 펜 그리기 / 지우개 (팝업) ----------
  function openDrawModal(tool: "pen" | "eraser") {
    setDrawTool(tool);
    setSelectedStickerId(null);
    setShowStickerPicker(false);
    setDrawModalOpen(true);
  }

  function closeDrawModal() {
    setDrawModalOpen(false);
    syncPreview();
  }

  function toModalStagePoint(clientX: number, clientY: number) {
    const rect = modalCanvasRef.current!.getBoundingClientRect();
    const s = rect.width / STAGE_WIDTH;
    return { x: (clientX - rect.left) / s, y: (clientY - rect.top) / s };
  }

  function handleModalPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingStateRef.current = toModalStagePoint(e.clientX, e.clientY);
  }

  function handleModalPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingStateRef.current) return;
    e.preventDefault();
    const to = toModalStagePoint(e.clientX, e.clientY);
    const from = drawingStateRef.current;
    const ink = getInk();
    for (const ctx of [modalCanvasRef.current?.getContext("2d"), ink.getContext("2d")]) {
      if (!ctx) continue;
      ctx.globalCompositeOperation = drawTool === "eraser" ? "destination-out" : "source-over";
      ctx.strokeStyle = penColor;
      ctx.lineWidth = drawTool === "eraser" ? 28 : 6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    drawingStateRef.current = to;
    if (drawTool === "pen") setHasInk(true);
  }

  function handleModalPointerUp() {
    drawingStateRef.current = null;
  }

  function clearInk() {
    const ink = getInk();
    ink.getContext("2d")?.clearRect(0, 0, ink.width, ink.height);
    syncPreview();
    const modalCanvas = modalCanvasRef.current;
    if (modalCanvas) {
      modalCanvas.getContext("2d")?.clearRect(0, 0, modalCanvas.width, modalCanvas.height);
    }
    setHasInk(false);
  }

  // ---------- 빈 곳 탭: 스티커 선택 해제 ----------
  function handleStageBackgroundPointerDown(
    e: React.PointerEvent<HTMLDivElement>
  ) {
    if (e.target !== e.currentTarget) return;
    setSelectedStickerId(null);
  }

  // ---------- 스티커 ----------
  function addSticker(sticker: string) {
    if (stickers.length >= MAX_STICKERS) return;
    const id = newId();
    setStickers((prev) => [
      ...prev,
      { id, x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2, size: 90, sticker },
    ]);
    setSelectedStickerId(id);
    setShowStickerPicker(false);
  }

  function updateSticker(id: string, patch: Partial<StickerItem>) {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  function deleteSticker(id: string) {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    setSelectedStickerId(null);
  }

  // ---------- 합성 & 전송 ----------
  async function handleSubmitClick() {
    setClientError(null);

    const hasContent = message.trim().length > 0 || stickers.length > 0 || hasInk;

    if (!hasContent) {
      setClientError("편지지에 글씨나 그림, 스티커 중 하나는 담아주세요.");
      return;
    }

    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = STAGE_WIDTH;
      canvas.height = STAGE_HEIGHT;
      const ctx = canvas.getContext("2d")!;

      const gradient = ctx.createLinearGradient(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
      gradient.addColorStop(0, theme.bgFrom);
      gradient.addColorStop(1, theme.bgTo);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

      if (theme.lined) {
        ctx.strokeStyle = "rgba(0,0,0,0.08)";
        ctx.lineWidth = 1;
        for (let ly = 90; ly < STAGE_HEIGHT; ly += 42) {
          ctx.beginPath();
          ctx.moveTo(30, ly);
          ctx.lineTo(STAGE_WIDTH - 30, ly);
          ctx.stroke();
        }
      }

      drawPaperTexture(ctx, STAGE_WIDTH, STAGE_HEIGHT);

      if (inkRef.current) {
        ctx.drawImage(inkRef.current, 0, 0);
      }

      const fontFamily = fontProbeRef.current
        ? getComputedStyle(fontProbeRef.current).fontFamily
        : "sans-serif";
      try {
        await document.fonts.load(`${MESSAGE_FONT_SIZE}px ${fontFamily}`);
      } catch {
        // 폰트 로드 실패 시 기본 폰트로 그대로 진행
      }

      if (message.trim()) {
        ctx.fillStyle = theme.ink;
        ctx.font = `${MESSAGE_FONT_SIZE}px ${fontFamily}`;
        ctx.textBaseline = "top";
        const lines = wrapText(ctx, message, MESSAGE_AREA.width);
        lines.forEach((line, i) => {
          ctx.fillText(
            line,
            MESSAGE_AREA.x,
            MESSAGE_AREA.y + i * MESSAGE_LINE_HEIGHT
          );
        });
      }

      for (const sticker of stickers) {
        ctx.font = `${sticker.size}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sticker.sticker, sticker.x, sticker.y);
      }

      // 배경이 항상 불투명하게 채워지므로 JPEG로 내보내면 같은 그림도
      // PNG보다 훨씬 작은 용량으로 저장할 수 있다.
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);

      if (imageInputRef.current) imageInputRef.current.value = dataUrl;
      if (previewInputRef.current) previewInputRef.current.value = message.trim();
      if (hasContentInputRef.current) hasContentInputRef.current.value = "true";

      formRef.current?.requestSubmit();
    } finally {
      setBusy(false);
    }
  }

  if (state.status === "success") {
    if (!attachedOrnament) {
      // 편지 전송 직후엔 트리 꾸미기를 바로 이어서 하도록, 스크롤 없이 화면에 바로 보이게 한다.
      return (
        <div className="rounded-2xl border border-[var(--gold)]/40 bg-white/5 p-6 text-center">
          <p className="font-heading text-2xl text-[var(--snow)]">
            편지가 트리 밑에 놓였어요 🎁
          </p>
          <p className="mt-1 text-sm text-[var(--snow)]/70">
            {recipientName}님이 열어볼 때까지 비밀로 남아있을 거예요.
          </p>
          <TreeDecorator
            slug={slug}
            letterId={state.newLetterId}
            existingOrnaments={state.ornaments}
            onDecorated={setAttachedOrnament}
            recommendedOrnament={recommendedOrnament}
          />
        </div>
      );
    }

    const treeOrnaments = [...state.ornaments, attachedOrnament];

    return (
      <div className="rounded-2xl border border-[var(--gold)]/40 bg-white/5 p-6 text-center">
        <p className="font-heading text-2xl text-[var(--snow)]">
          편지가 트리 밑에 놓였어요 🎁
        </p>
        <p className="mt-1 text-sm text-[var(--snow)]/70">
          {recipientName}님이 열어볼 때까지 비밀로 남아있을 거예요.
        </p>
        <div className="mt-4">
          <GiftTreeScene
            count={state.letterCount}
            themeIds={state.themeIds}
            ornaments={treeOrnaments}
            highlightLastAsNew
          />
        </div>

        <p className="mt-4 text-sm text-[var(--gold)]">
          트리에 장식을 달았어요! 🎄✨ 위 트리에서 바로 확인할 수 있어요.
        </p>
      </div>
    );
  }

  const isSubmitting = pending || busy;

  return (
    <div className="space-y-3">
      <span
        ref={fontProbeRef}
        className="font-heading pointer-events-none absolute -z-10 opacity-0"
        aria-hidden
      >
        폰트
      </span>

      <input
        name="senderName"
        placeholder="보내는 사람 (비워두면 '이름 모를 산타'로 전달돼요)"
        maxLength={20}
        form="letter-form"
        className="w-full rounded-xl border border-[var(--pine-dark)]/15 bg-white px-4 py-3 text-[var(--pine-dark)] placeholder:text-[var(--pine-dark)]/40 focus:outline-none focus:ring-2 focus:ring-[var(--gold)]"
      />

      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-[var(--snow)]/70">
          편지지
        </span>
        {LETTER_THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            title={t.label}
            onClick={() => {
              setThemeId(t.id);
              setPenColor(t.ink);
            }}
            className={`h-8 w-8 rounded-full border-2 ${
              themeId === t.id ? "border-[var(--gold)]" : "border-white/30"
            }`}
            style={{
              background: `linear-gradient(135deg, ${t.bgFrom}, ${t.bgTo})`,
            }}
          />
        ))}
      </div>

      {/* 도구 모음 */}
      <div className="rounded-xl border border-white/15 bg-white/10 p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openDrawModal("pen")}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-[var(--snow)]"
          >
            ✏️ 펜으로 그리기
          </button>
          <button
            type="button"
            onClick={() => openDrawModal("eraser")}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-[var(--snow)]"
          >
            🧽 지우개
          </button>
          <button
            type="button"
            onClick={() => setShowStickerPicker((v) => !v)}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-[var(--snow)]"
          >
            🎀 스티커
          </button>
          {hasInk && (
            <button
              type="button"
              onClick={clearInk}
              className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-[var(--snow)]"
            >
              🧹 그림 지우기
            </button>
          )}
        </div>

        {showStickerPicker && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {STICKERS.map((sticker) => (
              <button
                key={sticker}
                type="button"
                onClick={() => addSticker(sticker)}
                className="rounded-lg bg-white/10 px-2 py-1 text-lg hover:bg-white/20"
              >
                {sticker}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-center text-xs text-[var(--snow)]/50">
        편지지를 눌러서 바로 글씨를 써보세요 · 그림은 펜/지우개 버튼을 눌러 그려보세요
      </p>

      {/* 편지지 스테이지 */}
      <div
        ref={outerRef}
        className="relative mx-auto w-full max-w-[280px] touch-none overflow-hidden rounded-2xl border border-black/10 shadow-xl"
        style={{
          aspectRatio: `${STAGE_WIDTH} / ${STAGE_HEIGHT}`,
          background: `linear-gradient(135deg, ${theme.bgFrom}, ${theme.bgTo})`,
        }}
      >
        <div
          onPointerDown={handleStageBackgroundPointerDown}
          className="absolute left-0 top-0"
          style={{
            width: STAGE_WIDTH,
            height: STAGE_HEIGHT,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          {theme.lined && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(to bottom, transparent 0, transparent 41px, rgba(0,0,0,0.08) 42px)",
                backgroundPosition: "0 90px",
              }}
            />
          )}

          <div aria-hidden className="paper-texture" />

          <canvas
            ref={canvasRef}
            width={STAGE_WIDTH}
            height={STAGE_HEIGHT}
            className="absolute left-0 top-0"
            style={{
              width: STAGE_WIDTH,
              height: STAGE_HEIGHT,
              pointerEvents: "none",
            }}
          />

          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onPointerDown={() => setSelectedStickerId(null)}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder={`${recipientName}님에게 편지를 적어보세요`}
            className="font-heading absolute resize-none border-none bg-transparent outline-none placeholder:opacity-40"
            style={{
              left: MESSAGE_AREA.x,
              top: MESSAGE_AREA.y,
              width: MESSAGE_AREA.width,
              height: MESSAGE_AREA.height,
              fontSize: MESSAGE_FONT_SIZE,
              lineHeight: `${MESSAGE_LINE_HEIGHT}px`,
              color: theme.ink,
            }}
          />

          {stickers.map((sticker) => (
            <DraggableSticker
              key={sticker.id}
              item={sticker}
              scaleRectOf={outerRef}
              selected={selectedStickerId === sticker.id}
              onSelect={() => setSelectedStickerId(sticker.id)}
              onChange={(patch) => updateSticker(sticker.id, patch)}
              onDelete={() => deleteSticker(sticker.id)}
            />
          ))}
        </div>
      </div>

      {drawModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/85 p-3">
          <div className="flex flex-wrap items-center justify-center gap-2 pb-3">
            <button
              type="button"
              onClick={() => setDrawTool("pen")}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                drawTool === "pen"
                  ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                  : "bg-white/10 text-[var(--snow)]"
              }`}
            >
              ✏️ 펜
            </button>
            <button
              type="button"
              onClick={() => setDrawTool("eraser")}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                drawTool === "eraser"
                  ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                  : "bg-white/10 text-[var(--snow)]"
              }`}
            >
              🧽 지우개
            </button>
            {hasInk && (
              <button
                type="button"
                onClick={clearInk}
                className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-[var(--snow)]"
              >
                🧹 전체 지우기
              </button>
            )}
            <button
              type="button"
              onClick={closeDrawModal}
              className="rounded-lg bg-[var(--pine-dark)] px-4 py-1.5 text-sm font-semibold text-white"
            >
              완료
            </button>
          </div>

          {drawTool === "pen" && (
            <div className="flex flex-wrap justify-center gap-2 pb-3">
              {PEN_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`펜 색상 ${c}`}
                  onClick={() => setPenColor(c)}
                  className={`h-7 w-7 rounded-full border-2 ${
                    penColor === c ? "border-[var(--gold)]" : "border-transparent"
                  }`}
                  style={{
                    backgroundColor: c,
                    boxShadow: c === "#ffffff" ? "inset 0 0 0 1px #ddd" : undefined,
                  }}
                />
              ))}
            </div>
          )}

          <div ref={modalAreaRef} className="flex min-h-0 flex-1 items-center justify-center">
            <div
              className="relative touch-none overflow-hidden rounded-2xl border border-black/10 shadow-xl"
              style={{
                width: modalScale > 0 ? STAGE_WIDTH * modalScale : "1px",
                height: modalScale > 0 ? STAGE_HEIGHT * modalScale : "1px",
                background: `linear-gradient(135deg, ${theme.bgFrom}, ${theme.bgTo})`,
                visibility: modalScale > 0 ? "visible" : "hidden",
              }}
            >
              {theme.lined && (
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(to bottom, transparent 0, transparent 41px, rgba(0,0,0,0.08) 42px)",
                    backgroundPosition: `0 ${90 * modalScale}px`,
                    backgroundSize: `100% ${42 * modalScale}px`,
                  }}
                />
              )}

              <div aria-hidden className="paper-texture" />

              {message.trim() && (
                <div
                  aria-hidden
                  className="font-heading pointer-events-none absolute whitespace-pre-wrap opacity-70"
                  style={{
                    left: MESSAGE_AREA.x * modalScale,
                    top: MESSAGE_AREA.y * modalScale,
                    width: MESSAGE_AREA.width * modalScale,
                    height: MESSAGE_AREA.height * modalScale,
                    fontSize: MESSAGE_FONT_SIZE * modalScale,
                    lineHeight: `${MESSAGE_LINE_HEIGHT * modalScale}px`,
                    color: theme.ink,
                  }}
                >
                  {message}
                </div>
              )}

              {stickers.map((sticker) => (
                <span
                  key={sticker.id}
                  aria-hidden
                  className="pointer-events-none absolute select-none leading-none"
                  style={{
                    left: (sticker.x - sticker.size / 2) * modalScale,
                    top: (sticker.y - sticker.size / 2) * modalScale,
                    width: sticker.size * modalScale,
                    height: sticker.size * modalScale,
                    fontSize: sticker.size * 0.8 * modalScale,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {sticker.sticker}
                </span>
              ))}

              <canvas
                ref={modalCanvasRef}
                width={STAGE_WIDTH}
                height={STAGE_HEIGHT}
                onPointerDown={handleModalPointerDown}
                onPointerMove={handleModalPointerMove}
                onPointerUp={handleModalPointerUp}
                onPointerLeave={handleModalPointerUp}
                onPointerCancel={handleModalPointerUp}
                className="absolute left-0 top-0 h-full w-full"
                style={{ touchAction: "none" }}
              />
            </div>
          </div>

          <p className="pt-3 text-center text-xs text-[var(--snow)]/60">
            {drawTool === "pen"
              ? "손가락으로 그어서 그려보세요"
              : "지우고 싶은 부분을 손가락으로 문질러보세요"}
          </p>
        </div>
      )}

      {(clientError || state.status === "error") && (
        <p className="rounded-lg bg-white/90 px-3 py-2 text-sm text-[var(--holly)]">
          {clientError ?? (state.status === "error" ? state.error : "")}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmitClick}
        disabled={isSubmitting}
        className="w-full rounded-xl bg-[var(--pine-dark)] px-4 py-3 font-semibold text-white transition hover:bg-[var(--pine)] disabled:opacity-60"
      >
        {isSubmitting ? "편지를 보내는 중..." : "트리 밑에 편지 놓아두기"}
      </button>

      <form id="letter-form" ref={formRef} action={formAction} className="hidden">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="theme" value={themeId} />
        <input ref={imageInputRef} type="hidden" name="image" />
        <input ref={previewInputRef} type="hidden" name="previewText" />
        <input ref={hasContentInputRef} type="hidden" name="hasContent" value="false" />
      </form>
    </div>
  );
}

function DraggableSticker({
  item,
  scaleRectOf,
  selected,
  onSelect,
  onChange,
  onDelete,
}: {
  item: StickerItem;
  scaleRectOf: React.RefObject<HTMLDivElement | null>;
  selected: boolean;
  onSelect: () => void;
  onChange: (patch: Partial<StickerItem>) => void;
  onDelete: () => void;
}) {
  const dragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    scale: number;
  } | null>(null);
  const resizeRef = useRef<{ startClientY: number; startSize: number; scale: number } | null>(
    null
  );

  function getScale() {
    const rect = scaleRectOf.current!.getBoundingClientRect();
    return rect.width / STAGE_WIDTH;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.preventDefault();
    onSelect();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockPageScroll();
    dragRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: item.x,
      startY: item.y,
      scale: getScale(),
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    e.preventDefault();
    const { startClientX, startClientY, startX, startY, scale } = dragRef.current;
    const dx = (e.clientX - startClientX) / scale;
    const dy = (e.clientY - startClientY) / scale;
    const half = item.size / 2;
    const nextX = Math.min(STAGE_WIDTH - half, Math.max(half, startX + dx));
    const nextY = Math.min(STAGE_HEIGHT - half, Math.max(half, startY + dy));
    onChange({ x: nextX, y: nextY });
  }

  function handlePointerUp() {
    dragRef.current = null;
    unlockPageScroll();
  }

  function handleResizeDown(e: React.PointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockPageScroll();
    resizeRef.current = { startClientY: e.clientY, startSize: item.size, scale: getScale() };
  }

  function handleResizeMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!resizeRef.current) return;
    e.preventDefault();
    const { startClientY, startSize, scale } = resizeRef.current;
    const dy = (e.clientY - startClientY) / scale;
    const next = Math.min(220, Math.max(30, startSize + dy * 0.8));
    onChange({ size: Math.round(next) });
  }

  function handleResizeUp() {
    resizeRef.current = null;
    unlockPageScroll();
  }

  return (
    <div
      className="absolute flex items-center justify-center"
      style={{
        left: item.x - item.size / 2,
        top: item.y - item.size / 2,
        width: item.size,
        height: item.size,
        fontSize: item.size * 0.8,
        touchAction: "none",
        outline: selected ? "2px dashed var(--holly)" : undefined,
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <span className="select-none leading-none">{item.sticker}</span>

      {selected && (
        <>
          <button
            type="button"
            onPointerDown={stopPD}
            onClick={onDelete}
            className="absolute -top-3 -right-3 rounded-full bg-[var(--holly)] px-2 py-0.5 text-xs text-white"
          >
            ✕
          </button>
          <div
            onPointerDown={handleResizeDown}
            onPointerMove={handleResizeMove}
            onPointerUp={handleResizeUp}
            onPointerLeave={handleResizeUp}
            onPointerCancel={handleResizeUp}
            className="absolute -bottom-2 -right-2 h-5 w-5 cursor-nwse-resize rounded-full border-2 border-white bg-[var(--gold)]"
            style={{ touchAction: "none" }}
          />
        </>
      )}
    </div>
  );
}
