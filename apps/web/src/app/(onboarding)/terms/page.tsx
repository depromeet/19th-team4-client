import { redirect } from 'next/navigation';

/** 약관 동의는 정보 입력의 마지막 시트로 옮겼다. 예전 주소로 들어오면 처음부터 시작한다. */
export default function TermsPage() {
  redirect('/onboarding');
}
