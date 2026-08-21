"use client";

import { useEffect, useState } from "react";

export default function KakaoBrowserNotice() {
  const [isKakao, setIsKakao] = useState(false);

  useEffect(() => {
    // navigator.userAgent는 서버에서 알 수 없는 클라이언트 전용 값이라
    // 마운트 후 한 번만 확인한다.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsKakao(/kakaotalk/i.test(navigator.userAgent));
  }, []);

  if (!isKakao) return null;

  function openExternal() {
    const url = window.location.href;
    window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`;
  }

  return (
    <div className="mb-3 rounded-xl border border-[var(--gold)]/40 bg-white/10 p-3 text-center text-xs text-[var(--snow)]">
      카카오톡 안에서는 그림을 그릴 때 화면이 흔들릴 수 있어요.
      <br />
      <button
        type="button"
        onClick={openExternal}
        className="mt-1 rounded-lg bg-[var(--gold)] px-3 py-1 font-medium text-[var(--pine-dark)]"
      >
        다른 브라우저로 열기
      </button>
      <p className="mt-1 text-[var(--snow)]/50">
        (버튼이 안 되면 오른쪽 위 ⋯ 메뉴에서 &ldquo;다른 브라우저로 열기&rdquo;를 눌러주세요)
      </p>
    </div>
  );
}
