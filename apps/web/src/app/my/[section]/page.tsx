import { notFound } from 'next/navigation';

import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { StateMessage } from '@/shared/components/state-message';

// TODO(담당 미정): 마이페이지 하위 화면은 디자인이 나오면 각자의 라우트로 옮긴다.
const SECTIONS = {
  profile: '사주 정보 수정',
  account: '로그인 정보',
  notices: '공지사항',
  inquiry: '문의하기',
  policy: '약관 및 정책',
} as const;

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export default async function Page({ params }: PageProps<'/my/[section]'>) {
  const { section } = await params;
  if (!Object.hasOwn(SECTIONS, section)) notFound();
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader left={<BackButton fallback="/my" />} />
      <StateMessage
        title={SECTIONS[section as keyof typeof SECTIONS]}
        description="준비 중이에요."
      />
    </main>
  );
}
