// 한국은 서머타임이 없어 UTC+9로 고정되어 있으므로 오프셋 계산만으로 충분하다.
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

function toKstDate(date: Date): Date {
  return new Date(date.getTime() + KST_OFFSET_MS);
}

// 한국 시간(KST) 기준 올해 크리스마스 당일 자정(00:00)에 해당하는 실제 시각.
export function getChristmasUnlockAt(now: Date = new Date()): Date {
  const kstYear = toKstDate(now).getUTCFullYear();
  return new Date(Date.UTC(kstYear, 11, 25, 0, 0, 0) - KST_OFFSET_MS);
}

export type ChristmasCountdown = {
  unlocked: boolean;
  unlockAt: Date;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

export function getChristmasCountdown(now: Date = new Date()): ChristmasCountdown {
  const unlockAt = getChristmasUnlockAt(now);
  const diffMs = unlockAt.getTime() - now.getTime();
  const unlocked = diffMs <= 0;
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));

  return {
    unlocked,
    unlockAt,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

// 편지는 크리스마스 당일 자정(한국시간)이 되어야 열어볼 수 있다.
export function isLetterUnlocked(now: Date = new Date()): boolean {
  return getChristmasCountdown(now).unlocked;
}
