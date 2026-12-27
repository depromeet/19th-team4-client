import { notFound } from 'next/navigation';

import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { StateMessage } from '@/shared/components/state-message';
import { MY_SECTIONS } from '@/shared/routes/my';

export function generateStaticParams() {
  return MY_SECTIONS.map(({ section }) => ({ section }));
}

export default async function Page({ params }: PageProps<'/my/[section]'>) {
  const { section } = await params;
  const page = MY_SECTIONS.find((item) => item.section === section);
  if (!page) notFound();
  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader left={<BackButton fallback="/my" />} />
      <StateMessage title={page.title} description="준비 중이에요." />
    </main>
  );
}
