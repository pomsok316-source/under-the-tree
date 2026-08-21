import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-4xl">🔍🎄</p>
      <h1 className="font-heading mt-3 text-3xl text-[var(--snow)]">
        존재하지 않는 편지함이에요
      </h1>
      <p className="mt-2 text-[var(--snow)]/70">
        링크를 다시 확인해주세요.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-xl bg-[var(--holly)] px-5 py-2.5 font-semibold text-white transition hover:bg-[var(--holly-dark)]"
      >
        홈으로 돌아가기
      </Link>
    </main>
  );
}
