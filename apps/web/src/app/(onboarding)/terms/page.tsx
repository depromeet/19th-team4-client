import { TermsAgreement } from '@/domains/onboarding/components/terms/TermsAgreement';

export default function TermsPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6">
      <h1 className="text-title-lg">약관 동의</h1>
      <Link href="/" className="underline">
        메인으로
      </Link>
    </main>
  );
}
