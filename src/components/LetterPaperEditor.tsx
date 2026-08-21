"use client";

import { useActionState, useRef, useState } from "react";
import { sendLetterAction, type SendLetterState } from "@/app/actions";
import GiftTreeScene from "./GiftTreeScene";
import TreeDecorator from "./TreeDecorator";
import {
  DEFAULT_THEME_ID,
  LETTER_THEMES,
  MAX_STICKERS,
  MAX_TEXT_BOXES,
  PEN_COLORS,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  STICKERS,
  TEXT_CONTENT_MAX_LENGTH,
  getTheme,
  type Ornament,
} from "@/lib/letterbox";

const initialState: SendLetterState = { status: "idle" };

type TextBox = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  color: string;
  text: string;
};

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

type Selection = { type: "text" | "sticker"; id: string } | null;

function newId() {
  return Math.random().toString(36).slice(2, 10);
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
}: {
  slug: string;
  recipientName: string;
}) {
  const [state, formAction, pending] = useActionState(
    sendLetterAction,
    initialState
  );

  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [mode, setMode] = useState<"select" | "pen">("select");
  const [penColor, setPenColor] = useState(getTheme(DEFAULT_THEME_ID).ink);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [stickers, setStickers] = useState<StickerItem[]>([]);
  const [selected, setSelected] = useState<Selection>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);
  const [attachedOrnament, setAttachedOrnament] = useState<Ornament | null>(null);

  const theme = getTheme(themeId);

  const outerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fontProbeRef = useRef<HTMLSpanElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const previewInputRef = useRef<HTMLInputElement>(null);
  const hasContentInputRef = useRef<HTMLInputElement>(null);

  const drawingStateRef = useRef<{ x: number; y: number } | null>(null);

  function getScaleAndRect() {
    const rect = outerRef.current!.getBoundingClientRect();
    return { rect, scale: rect.width / STAGE_WIDTH };
  }

  function toStagePoint(clientX: number, clientY: number) {
    const { rect, scale } = getScaleAndRect();
    return { x: (clientX - rect.left) / scale, y: (clientY - rect.top) / scale };
  }

  // ---------- 펜 그리기 ----------
  function handleCanvasPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== "pen") return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockPageScroll();
    drawingStateRef.current = toStagePoint(e.clientX, e.clientY);
  }

  function handleCanvasPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (mode !== "pen" || !drawingStateRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const to = toStagePoint(e.clientX, e.clientY);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(drawingStateRef.current.x, drawingStateRef.current.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    drawingStateRef.current = to;
    setHasInk(true);
  }

  function handleCanvasPointerUp() {
    drawingStateRef.current = null;
    unlockPageScroll();
  }

  function clearInk() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasInk(false);
  }

  // ---------- 배경 탭: 그 자리에 바로 글쓰기 ----------
  function handleStageBackgroundPointerDown(
    e: React.PointerEvent<HTMLDivElement>
  ) {
    if (e.target !== e.currentTarget) return;

    if (mode !== "select") {
      setSelected(null);
      setEditingTextId(null);
      return;
    }

    const withoutEmpties = textBoxes.filter((box) => box.text.trim() !== "");
    if (withoutEmpties.length !== textBoxes.length) {
      setTextBoxes(withoutEmpties);
    }
    if (withoutEmpties.length >= MAX_TEXT_BOXES) return;

    const point = toStagePoint(e.clientX, e.clientY);
    const width = 220;
    const height = 100;
    const x = Math.min(STAGE_WIDTH - width, Math.max(0, point.x - width / 2));
    const y = Math.min(STAGE_HEIGHT - height, Math.max(0, point.y - height / 2));
    const id = newId();

    setTextBoxes([
      ...withoutEmpties,
      { id, x, y, width, height, fontSize: 30, color: theme.ink, text: "" },
    ]);
    setSelected({ type: "text", id });
    setEditingTextId(id);
  }

  function updateTextBox(id: string, patch: Partial<TextBox>) {
    setTextBoxes((prev) =>
      prev.map((box) => (box.id === id ? { ...box, ...patch } : box))
    );
  }

  function deleteTextBox(id: string) {
    setTextBoxes((prev) => prev.filter((box) => box.id !== id));
    setSelected(null);
    setEditingTextId(null);
  }

  // ---------- 스티커 ----------
  function addSticker(sticker: string) {
    if (stickers.length >= MAX_STICKERS) return;
    const id = newId();
    setStickers((prev) => [
      ...prev,
      { id, x: STAGE_WIDTH / 2, y: STAGE_HEIGHT / 2, size: 90, sticker },
    ]);
    setSelected({ type: "sticker", id });
    setShowStickerPicker(false);
  }

  function updateSticker(id: string, patch: Partial<StickerItem>) {
    setStickers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  function deleteSticker(id: string) {
    setStickers((prev) => prev.filter((s) => s.id !== id));
    setSelected(null);
  }

  // ---------- 합성 & 전송 ----------
  async function handleSubmitClick() {
    setClientError(null);

    const hasContent =
      textBoxes.some((box) => box.text.trim().length > 0) ||
      stickers.length > 0 ||
      hasInk;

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

      if (canvasRef.current) {
        ctx.drawImage(canvasRef.current, 0, 0);
      }

      const fontFamily = fontProbeRef.current
        ? getComputedStyle(fontProbeRef.current).fontFamily
        : "sans-serif";
      try {
        await document.fonts.load(`32px ${fontFamily}`);
      } catch {
        // 폰트 로드 실패 시 기본 폰트로 그대로 진행
      }

      for (const box of textBoxes) {
        if (!box.text.trim()) continue;
        ctx.fillStyle = box.color;
        ctx.font = `${box.fontSize}px ${fontFamily}`;
        ctx.textBaseline = "top";
        const lines = wrapText(ctx, box.text, box.width);
        lines.forEach((line, i) => {
          ctx.fillText(line, box.x, box.y + i * box.fontSize * 1.3);
        });
      }

      for (const sticker of stickers) {
        ctx.font = `${sticker.size}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sticker.sticker, sticker.x, sticker.y);
      }

      const dataUrl = canvas.toDataURL("image/png");
      const previewText = textBoxes
        .map((box) => box.text.trim())
        .filter(Boolean)
        .join(" ");

      if (imageInputRef.current) imageInputRef.current.value = dataUrl;
      if (previewInputRef.current) previewInputRef.current.value = previewText;
      if (hasContentInputRef.current) hasContentInputRef.current.value = "true";

      formRef.current?.requestSubmit();
    } finally {
      setBusy(false);
    }
  }

  if (state.status === "success") {
    const treeOrnaments = attachedOrnament
      ? [...state.ornaments, attachedOrnament]
      : state.ornaments;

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

        {attachedOrnament ? (
          <p className="mt-4 text-sm text-[var(--gold)]">
            트리에 장식을 달았어요! 🎄✨ 위 트리에서 바로 확인할 수 있어요.
          </p>
        ) : (
          <TreeDecorator
            slug={slug}
            letterId={state.newLetterId}
            existingOrnaments={state.ornaments}
            onDecorated={setAttachedOrnament}
          />
        )}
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
            onClick={() => setMode("select")}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              mode === "select"
                ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                : "bg-white/10 text-[var(--snow)]"
            }`}
          >
            👆 이동/선택
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("pen");
              setSelected(null);
              setEditingTextId(null);
            }}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              mode === "pen"
                ? "bg-[var(--gold)] text-[var(--pine-dark)]"
                : "bg-white/10 text-[var(--snow)]"
            }`}
          >
            ✏️ 펜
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

        {mode === "pen" && (
          <div className="mt-2 flex gap-2">
            {PEN_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`펜 색상 ${c}`}
                onClick={() => setPenColor(c)}
                className={`h-6 w-6 rounded-full border-2 ${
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
        {mode === "pen"
          ? "편지지 위를 손가락으로 그어서 그려보세요"
          : "편지지를 탭하면 그 자리에 바로 글씨를 쓸 수 있어요"}
      </p>

      {/* 편지지 스테이지 */}
      <div
        ref={outerRef}
        onPointerDown={handleStageBackgroundPointerDown}
        className="relative mx-auto w-full max-w-[280px] touch-none overflow-hidden rounded-2xl border border-black/10 shadow-xl"
        style={{
          aspectRatio: `${STAGE_WIDTH} / ${STAGE_HEIGHT}`,
          background: `linear-gradient(135deg, ${theme.bgFrom}, ${theme.bgTo})`,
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

        <canvas
          ref={canvasRef}
          width={STAGE_WIDTH}
          height={STAGE_HEIGHT}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerLeave={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className="absolute inset-0 h-full w-full"
          style={{ touchAction: "none", pointerEvents: mode === "pen" ? "auto" : "none" }}
        />

        {textBoxes.map((box) => (
          <DraggableText
            key={box.id}
            box={box}
            scaleRectOf={outerRef}
            mode={mode}
            selected={selected?.type === "text" && selected.id === box.id}
            editing={editingTextId === box.id}
            onSelect={() => setSelected({ type: "text", id: box.id })}
            onStartEdit={() => setEditingTextId(box.id)}
            onStopEdit={() => setEditingTextId(null)}
            onChange={(patch) => updateTextBox(box.id, patch)}
            onDelete={() => deleteTextBox(box.id)}
          />
        ))}

        {stickers.map((sticker) => (
          <DraggableSticker
            key={sticker.id}
            item={sticker}
            scaleRectOf={outerRef}
            mode={mode}
            selected={selected?.type === "sticker" && selected.id === sticker.id}
            onSelect={() => setSelected({ type: "sticker", id: sticker.id })}
            onChange={(patch) => updateSticker(sticker.id, patch)}
            onDelete={() => deleteSticker(sticker.id)}
          />
        ))}
      </div>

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

function DraggableText({
  box,
  scaleRectOf,
  mode,
  selected,
  editing,
  onSelect,
  onStartEdit,
  onStopEdit,
  onChange,
  onDelete,
}: {
  box: TextBox;
  scaleRectOf: React.RefObject<HTMLDivElement | null>;
  mode: "select" | "pen";
  selected: boolean;
  editing: boolean;
  onSelect: () => void;
  onStartEdit: () => void;
  onStopEdit: () => void;
  onChange: (patch: Partial<TextBox>) => void;
  onDelete: () => void;
}) {
  const dragRef = useRef<{
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    scale: number;
  } | null>(null);
  const resizeRef = useRef<{
    startClientX: number;
    startClientY: number;
    startWidth: number;
    startHeight: number;
    scale: number;
  } | null>(null);

  function getScale() {
    const rect = scaleRectOf.current!.getBoundingClientRect();
    return rect.width / STAGE_WIDTH;
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (mode !== "select" || editing) return;
    e.preventDefault();
    onSelect();
    e.currentTarget.setPointerCapture(e.pointerId);
    lockPageScroll();
    dragRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startX: box.x,
      startY: box.y,
      scale: getScale(),
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    e.preventDefault();
    const { startClientX, startClientY, startX, startY, scale } = dragRef.current;
    const dx = (e.clientX - startClientX) / scale;
    const dy = (e.clientY - startClientY) / scale;
    onChange({ x: startX + dx, y: startY + dy });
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
    resizeRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      startWidth: box.width,
      startHeight: box.height,
      scale: getScale(),
    };
  }

  function handleResizeMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!resizeRef.current) return;
    e.preventDefault();
    const { startClientX, startClientY, startWidth, startHeight, scale } = resizeRef.current;
    const dx = (e.clientX - startClientX) / scale;
    const dy = (e.clientY - startClientY) / scale;
    const width = Math.min(520, Math.max(80, startWidth + dx));
    const height = Math.min(520, Math.max(40, startHeight + dy));
    onChange({ width: Math.round(width), height: Math.round(height) });
  }

  function handleResizeUp() {
    resizeRef.current = null;
    unlockPageScroll();
  }

  function adjustFontSize(delta: number) {
    const next = Math.min(72, Math.max(14, box.fontSize + delta));
    onChange({ fontSize: next });
  }

  return (
    <div
      className="absolute"
      style={{
        left: box.x,
        top: box.y,
        width: box.width,
        height: box.height,
        touchAction: "none",
        pointerEvents: mode === "pen" ? "none" : "auto",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {editing ? (
        <textarea
          autoFocus
          value={box.text}
          maxLength={TEXT_CONTENT_MAX_LENGTH}
          onChange={(e) => onChange({ text: e.target.value })}
          onBlur={onStopEdit}
          className="font-heading w-full resize-none rounded border-2 border-dashed border-[var(--holly)] bg-white/70 p-1 leading-[1.3] outline-none"
          style={{ fontSize: box.fontSize, color: box.color, height: box.height }}
        />
      ) : (
        <div
          onDoubleClick={() => mode === "select" && onStartEdit()}
          className={`font-heading h-full w-full whitespace-pre-wrap break-words leading-[1.3] ${
            selected ? "outline-dashed outline-2 outline-[var(--holly)]" : ""
          } ${box.text ? "" : "opacity-40"}`}
          style={{ fontSize: box.fontSize, color: box.color }}
        >
          {box.text || "빈 글상자 (더블탭해서 입력)"}
        </div>
      )}

      {selected && !editing && (
        <>
          <div className="absolute -top-9 left-0 flex w-full items-center justify-between gap-1">
            <button
              type="button"
              onPointerDown={stopPD}
              onClick={onStartEdit}
              className="rounded-full bg-[var(--pine-dark)] px-2 py-0.5 text-xs whitespace-nowrap text-white"
            >
              ✏️ 편집
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onPointerDown={stopPD}
                onClick={() => adjustFontSize(-4)}
                className="h-6 w-6 rounded-full bg-white/90 text-xs font-bold text-[var(--pine-dark)]"
              >
                A−
              </button>
              <button
                type="button"
                onPointerDown={stopPD}
                onClick={() => adjustFontSize(4)}
                className="h-6 w-6 rounded-full bg-white/90 text-xs font-bold text-[var(--pine-dark)]"
              >
                A+
              </button>
            </div>
            <button
              type="button"
              onPointerDown={stopPD}
              onClick={onDelete}
              className="rounded-full bg-[var(--holly)] px-2 py-0.5 text-xs text-white"
            >
              ✕
            </button>
          </div>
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

function DraggableSticker({
  item,
  scaleRectOf,
  mode,
  selected,
  onSelect,
  onChange,
  onDelete,
}: {
  item: StickerItem;
  scaleRectOf: React.RefObject<HTMLDivElement | null>;
  mode: "select" | "pen";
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
    if (mode !== "select") return;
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
    onChange({ x: startX + dx, y: startY + dy });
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
        pointerEvents: mode === "pen" ? "none" : "auto",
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
