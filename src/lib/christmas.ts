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

  // D-day 숫자는 "오늘 자정(KST)부터 크리스마스까지 남은 날짜 수"로 고정한다.
  // 남은 실제 시간(diffMs)을 그대로 86400으로 나누면 자정을 지나자마자 하루치가
  // 뚝 떨어져, 같은 날인데도 시간이 지날수록 D-day가 줄어드는 것처럼 보이는
  // 버그가 있었다 (예: 자정엔 D-99인데 낮엔 D-98로 표시).
  const kst = toKstDate(now);
  const todayKstMidnight = new Date(
    Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate(), 0, 0, 0) -
      KST_OFFSET_MS
  );
  const days = Math.max(
    0,
    Math.round((unlockAt.getTime() - todayKstMidnight.getTime()) / 86400000)
  );

  return {
    unlocked,
    unlockAt,
    days,
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

// 편지는 크리스마스 당일 자정(한국시간)이 되어야 열어볼 수 있다.
export function isLetterUnlocked(now: Date = new Date()): boolean {
  return getChristmasCountdown(now).unlocked;
}
