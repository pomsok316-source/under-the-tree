"use client";

import { useEffect, useState } from "react";
import { getChristmasCountdown, type ChristmasCountdown as Countdown } from "@/lib/christmas";

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export default function ChristmasCountdown() {
  // 서버/클라이언트 시각이 미세하게 달라 생기는 하이드레이션 불일치를 피하려고
  // 마운트 이후에만 실제 값을 채운다.
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const tick = () => setCountdown(getChristmasCountdown());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  if (!countdown) return null;

  return (
    <div className="sticky top-0 z-40 flex items-center justify-center gap-1.5 bg-[var(--night-sky-dark)]/90 px-3 py-1.5 text-center text-sm font-semibold text-[var(--snow)] shadow-md backdrop-blur-sm">
      {countdown.unlocked ? (
        <span>🎄 크리스마스가 됐어요! 편지를 열어보세요</span>
      ) : countdown.days > 0 ? (
        <span>
          🎄 크리스마스까지 D-{countdown.days}
        </span>
      ) : (
        <span>
          🎄 크리스마스까지 {pad(countdown.hours)}:{pad(countdown.minutes)}:
          {pad(countdown.seconds)}
        </span>
      )}
    </div>
  );
}
