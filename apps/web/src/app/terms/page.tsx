import Link from 'next/link';

// TODO: 약관 동의 화면 디자인 구현
export default function TermsPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6">
      <h1 className="text-xl font-bold">약관 동의</h1>
      <Link href="/" className="underline">
        메인으로
      </Link>
    </main>
  );
}
