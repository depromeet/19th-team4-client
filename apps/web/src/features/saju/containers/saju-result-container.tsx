'use client';

import { useGetSajuReadingSuspense } from '@moun/api';
import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

import { StateMessage } from '@/shared/components/state-message';

import { SajuResultSkeleton } from '../components/saju-result-skeleton';
import { SajuResultView } from '../components/saju-result-view';

type SajuResultContainerProps = {
  /** 페이지의 params. 숨겨진 이전 화면이 현재 URL 의 값을 읽지 않도록 이 화면의 값을 받는다. */
  params: Promise<{ id: string }>;
};

export function SajuResultContainer({ params }: SajuResultContainerProps) {
  const { id: readingId } = use(params);
  const router = useRouter();
  const { data: reading } = useGetSajuReadingSuspense(readingId);

  useEffect(() => {
    // 아직 분석 중인 결과로 바로 들어오면 로딩 화면에서 기다린다.
    if (reading.status !== 'ANALYZING') return;
    const topic = reading.topic ? `&topic=${reading.topic.toLowerCase()}` : '';
    router.replace(`/saju/analyzing?reading=${encodeURIComponent(reading.id)}${topic}`);
  }, [reading, router]);

  if (reading.status === 'ANALYZING') return <SajuResultSkeleton />;
  if (reading.status === 'FAILED' || !reading.result) {
    return (
      <StateMessage
        role="alert"
        title="돌을 읽지 못했어요"
        description="처음부터 다시 분석해 주세요."
      />
    );
  }
  return <SajuResultView readingId={reading.id} name={reading.name} result={reading.result} />;
}
