"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { decorateTreeAction, type DecorateTreeState } from "@/app/actions";
import DecoratedTree from "./DecoratedTree";
import {
  ORNAMENT_DRAWING_PX,
  ORNAMENT_STICKER_FONT_SIZE,
  PEN_COLORS,
  STICKERS,
  type Ornament,
  type OrnamentSize,
} from "@/lib/letterbox";

const initialState: DecorateTreeState = { status: "idle" };
const DRAW_CANVAS = 220;

type Content =
  | { type: "sticker"; sticker: string }
  | { type: "drawing"; imageDataUrl: string };

// 모바일에서 그림을 그리거나 장식을 드래그하는 동안 페이지가 같이
// 스크롤되지 않도록 터치가 지속되는 동안 body 스크롤을 잠근다.
function lockPageScroll() {
  document.body.style.overflow = "hidden";
}
function unlockPageScroll() {
  document.body.style.overflow = "";
}

export default function TreeDecorator({
  slug,
  letterId,
  existingOrnaments,
  onDecorated,
  recommendedOrnament = null,
}: {
  slug: string;
  letterId: string;
  existingOrnaments: Ornament[];
  onDecorated: (ornament: Ornament) => void;
  recommendedOrnament?: { emoji: string; label: string } | null;
}) {
  const [state, formAction, submitting] = useActionState(
    decorateTreeAction,
    initialState
  );
  const [skipped, setSkipped] = useState(false);
  const [pickMode, setPickMode] = useState<"sticker" | "draw" | null>(null);
  const [content, setContent] = useState<Content | null>(null);
  const [pos, setPos] = useState({ x: 50, y: 45 });
  const [size, setSize] = useState<OrnamentSize>("md");
  const [penColor, setPenColor] = useState(PEN_COLORS[0]);
  const [isErasing, setIsErasing] = useState(false);
  const [hasDrawnAnything, setHasDrawnAnything] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingStateRef = useRef<{ x: number; y: number } | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const typeInputRef = useRef<HTMLInputElement>(null);
  const stickerInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const xInputRef = useRef<HTMLInputElement>(null);
  const yInputRef = useRef<HTMLInputElement>(null);
  const sizeInputRef = useRef<HTMLInputElement>(null);
  const submittedOrnamentRef = useRef<Ornament | null>(null);

  useEffect(() => {
    if (state.status === "success" && submittedOrnamentRef.current) {
      onDecorated(submittedOrnamentRef.current);
    }
  }, [state.status, onDecorated]);

  function handlePreviewPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!content) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockPageScroll();
    dragRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: pos.x,
      startY: pos.y,
    };
  }

  function handlePreviewPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current || !previewRef.current) return;
    e.preventDefault();
    const rect = previewRef.current.getBoundingClientRect();
    const dxPercent = ((e.clientX - dragRef.current.startClientX) / rect.width) * 100;
    const dyPercent = ((e.clientY - dragRef.current.startClientY) / rect.height) * 100;
    setPos({
      x: Math.min(95, Math.max(5, dragRef.current.startX + dxPercent)),
      y: Math.min(95, Math.max(1, dragRef.current.startY + dyPercent)),
    });
  }

  function handlePreviewPointerUp() {
    dragRef.current = null;
    unlockPageScroll();
  }

  function toCanvasPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * DRAW_CANVAS,
      y: ((e.clientY - rect.top) / rect.height) * DRAW_CANVAS,
    };
  }

  function handleDrawDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockPageScroll();
    drawingStateRef.current = toCanvasPoint(e);
  }

  function handleDrawMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingStateRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const to = toCanvasPoint(e);
    ctx.globalCompositeOperation = isErasing ? "destination-out" : "source-over";
    ctx.strokeStyle = penColor;
    ctx.lineWidth = isErasing ? 20 : 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(drawingStateRef.current.x, drawingStateRef.current.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    drawingStateRef.current = to;
    setHasDrawnAnything(true);
  }

  function handleDrawUp() {
    drawingStateRef.current = null;
    unlockPageScroll();
  }

  function clearDrawing() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnAnything(false);
  }

  function confirmDrawing() {
    if (!canvasRef.current || !hasDrawnAnything) return;
    setContent({ type: "drawing", imageDataUrl: canvasRef.current.toDataURL("image/png") });
  }

  function handleSubmit() {
    if (!content) return;
    const roundedX = Math.round(pos.x);
    const roundedY = Math.round(pos.y);

    submittedOrnamentRef.current =
      content.type === "sticker"
        ? { type: "sticker", sticker: content.sticker, x: roundedX, y: roundedY, size }
        : { type: "drawing", imageDataUrl: content.imageDataUrl, x: roundedX, y: roundedY, size };

    if (typeInputRef.current) typeInputRef.current.value = content.type;
    if (stickerInputRef.current) {
      stickerInputRef.current.value = content.type === "sticker" ? content.sticker : "";
    }
    if (imageInputRef.current) {
      imageInputRef.current.value = content.type === "drawing" ? content.imageDataUrl : "";
    }
    if (xInputRef.current) xInputRef.current.value = String(roundedX);
    if (yInputRef.current) yInputRef.current.value = String(roundedY);
    if (sizeInputRef.current) sizeInputRef.current.value = size;
    formRef.current?.requestSubmit();
  }

  if (skipped) {
    return null;
  }

  if (state.status === "success") {
    return (
      <div className="mt-6 rounded-2xl border border-[var(--gold)]/40 bg-white/5 p-6 text-center">
        <p className="font-heading text-xl text-[var(--snow)]">
          트리에 장식을 달았어요! 🎄✨
        </p>
        <p className="mt-1 text-sm text-[var(--snow)]/70">
          위에 보이는 트리에서 바로 확인할 수 있어요.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-2xl border border-white/15 bg-white/10 p-4">
      <p className="font-heading text-center text-xl text-[var(--snow)]">
        트리도 함께 꾸며보세요 (1인당 1개)
      </p>

      <div
        ref={previewRef}
        onPointerDown={handlePreviewPointerDown}
        onPointerMove={handlePreviewPointerMove}
        onPointerUp={handlePreviewPointerUp}
        onPointerLeave={handlePreviewPointerUp}
        onPointerCancel={handlePreviewPointerUp}
        className="relative mx-auto mt-4 w-56 touch-none sm:w-64"
      >
        <DecoratedTree ornaments={existingOrnaments}>
          {content && (
            <div
              className="absolute select-none cursor-grab active:cursor-grabbing"
              style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: "translate(-50%, -50%)" }}
            >
              {content.type === "sticker" ? (
                <span
                  className="pointer-events-none block leading-none"
                  style={{
                    fontSize: ORNAMENT_STICKER_FONT_SIZE[size],
                    filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.45))",
                  }}
                >
                  {content.sticker}
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- base64 data URL
                <img
                  src={content.imageDataUrl}
                  alt="내 장식 미리보기"
                  draggable={false}
                  style={{
                    width: ORNAMENT_DRAWING_PX[size],
                    height: ORNAMENT_DRAWING_PX[size],
                    filter: "drop-shadow(0 2px 2px rgba(0,0,0,0.45))",
                  }}
                  className="pointer-events-none object-contain"
                />
              )}
            </div>
          )}
        </DecoratedTree>
      </div>

      {content && (
        <p className="mt-1 text-center text-xs text-[var(--snow)]/50">
          손가락으로 드래그해서 위치를 옮겨보세요
        </p>
      )}

      {!content && recommendedOrnament && (
        <button
          type="button"
          onClick={() => setContent({ type: "sticker", sticker: recommendedOrnament.emoji })}
          className="mx-auto mt-4 flex items-center gap-2 rounded-xl border border-[var(--gold)]/60 bg-[var(--gold)]/15 px-4 py-2 text-sm font-medium text-[var(--snow)]"
        >
          ✨ 추천 장식: {recommendedOrnament.emoji} {recommendedOrnament.label} 바로 달기
        </button>
      )}

      {!content && (
        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => setPickMode("sticker")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              pickMode === "sticker"
                ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                : "bg-white/10 text-[var(--snow)]"
            }`}
          >
            🎀 스티커
          </button>
          <button
            type="button"
            onClick={() => setPickMode("draw")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              pickMode === "draw"
                ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                : "bg-white/10 text-[var(--snow)]"
            }`}
          >
            🖌️ 직접 그리기
          </button>
        </div>
      )}

      {!content && pickMode === "sticker" && (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {STICKERS.map((sticker) => (
            <button
              key={sticker}
              type="button"
              onClick={() => setContent({ type: "sticker", sticker })}
              className="rounded-lg bg-white/10 px-2 py-1 text-lg hover:bg-white/20"
            >
              {sticker}
            </button>
          ))}
        </div>
      )}

      {!content && pickMode === "draw" && (
        <div className="mt-3 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            width={DRAW_CANVAS}
            height={DRAW_CANVAS}
            onPointerDown={handleDrawDown}
            onPointerMove={handleDrawMove}
            onPointerUp={handleDrawUp}
            onPointerLeave={handleDrawUp}
            onPointerCancel={handleDrawUp}
            className="touch-none rounded-lg border border-white/20 bg-white"
            style={{ width: 160, height: 160 }}
          />
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setPenColor(c);
                  setIsErasing(false);
                }}
                className={`h-5 w-5 rounded-full border-2 ${
                  !isErasing && penColor === c ? "border-[var(--gold)]" : "border-transparent"
                }`}
                style={{
                  backgroundColor: c,
                  boxShadow: c === "#ffffff" ? "inset 0 0 0 1px #ddd" : undefined,
                }}
              />
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => setIsErasing((v) => !v)}
              className={`rounded-lg px-3 py-1 text-xs font-medium ${
                isErasing
                  ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                  : "bg-white/10 text-[var(--snow)]"
              }`}
            >
              🧽 지우개
            </button>
            <button
              type="button"
              onClick={clearDrawing}
              className="rounded-lg bg-white/10 px-3 py-1 text-xs text-[var(--snow)]"
            >
              전체 지우기
            </button>
            <button
              type="button"
              onClick={confirmDrawing}
              disabled={!hasDrawnAnything}
              className="rounded-lg bg-[var(--gold)] px-3 py-1 text-xs font-medium text-[var(--pine-dark)] disabled:opacity-50"
            >
              이 그림 사용하기
            </button>
          </div>
        </div>
      )}

      {content && (
        <div className="mt-3 flex flex-col items-center gap-3">
          <div className="flex gap-2">
            {(["sm", "md", "lg"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`rounded-lg px-3 py-1 text-sm ${
                  size === s
                    ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                    : "bg-white/10 text-[var(--snow)]"
                }`}
              >
                {s === "sm" ? "작게" : s === "md" ? "보통" : "크게"}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setContent(null);
                setPickMode(null);
              }}
              className="rounded-lg bg-white/10 px-3 py-1.5 text-sm text-[var(--snow)]"
            >
              다시 고르기
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-xl bg-[var(--holly)] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? "달아주는 중..." : "🎄 트리에 달기"}
            </button>
          </div>
        </div>
      )}

      {state.status === "error" && (
        <p className="mt-3 rounded-lg bg-white/90 px-3 py-2 text-center text-sm text-[var(--holly)]">
          {state.error}
        </p>
      )}

      <div className="mt-3 text-center">
        <button
          type="button"
          onClick={() => setSkipped(true)}
          className="text-xs text-[var(--snow)]/40 underline underline-offset-4"
        >
          꾸미지 않고 넘어가기
        </button>
      </div>

      <form ref={formRef} action={formAction} className="hidden">
        <input type="hidden" name="slug" value={slug} />
        <input type="hidden" name="letterId" value={letterId} />
        <input ref={typeInputRef} type="hidden" name="type" />
        <input ref={stickerInputRef} type="hidden" name="sticker" />
        <input ref={imageInputRef} type="hidden" name="image" />
        <input ref={xInputRef} type="hidden" name="x" />
        <input ref={yInputRef} type="hidden" name="y" />
        <input ref={sizeInputRef} type="hidden" name="size" />
      </form>
    </div>
  );
}
