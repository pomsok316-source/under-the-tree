import CreateLetterboxForm from "@/components/CreateLetterboxForm";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      <p className="text-4xl">🎄</p>
      <h1 className="font-heading mt-3 text-5xl text-[var(--snow)]">
        트리밑에
      </h1>
      <p className="mt-4 text-[var(--snow)]/80">
        나만의 편지함을 만들고, 링크를 친구에게 보내보세요.
        <br />
        친구가 그 링크로 들어와 트리 밑에 편지를 놓아두면,
        <br />
        나만 그 편지를 열어볼 수 있어요.
      </p>

      <div className="mt-10 w-full rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm">
        <CreateLetterboxForm />
      </div>

      <p className="mt-8 text-xs text-[var(--snow)]/40">
        검색이나 목록으로는 다른 사람의 편지함을 찾을 수 없어요.
        <br />
        오직 링크로만 접속할 수 있습니다.
      </p>
    </main>
  );
}
