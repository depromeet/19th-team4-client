import Link from 'next/link';

// TODO: 사주 분석 로딩 화면 디자인 구현
export default function AnalyzingPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6">
      <h1 className="text-xl font-bold">사주 분석 중…</h1>
      <Link href="/" className="underline">
        메인으로
      </Link>
    </main>
  );
}
