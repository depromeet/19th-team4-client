'use client';

import {
  isLivePublicSaju,
  useGetMyPage,
  useGetMySajuAnalysisSuspense,
  useGetSajuAnalysisSuspense,
} from '@moun/api/server';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

import { StateMessage } from '@/shared/components/state-message';
import { useFlowDraft } from '@/shared/stores/flow-draft';

import { SajuResultSkeleton } from '../components/saju-result-skeleton';
import { SajuResultView } from '../components/saju-result-view';

export function SajuResultContainer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const activeRequestKey = useFlowDraft((draft) => draft.requestKey);
  const profile = useFlowDraft((draft) => draft.profile);
  const demoId = !isLivePublicSaju && id.startsWith('reading-') ? id : undefined;
  const requestKey = id === 'result' ? activeRequestKey : demoId;

  if (id === 'me') return <MyResult />;

  if (!requestKey) {
    return (
      <StateMessage
        title="먼저 사주를 읽어주세요"
        action={
          <Link href="/" className="underline">
            처음으로
          </Link>
        }
      />
    );
  }
  return (
    <PublicResult requestKey={requestKey} demoId={demoId} name={demoId ? '하늘' : profile?.name} />
  );
}

function PublicResult({
  requestKey,
  demoId,
  name,
}: {
  requestKey: string;
  demoId?: string;
  name?: string;
}) {
  const router = useRouter();
  const { data } = useGetSajuAnalysisSuspense(requestKey);
  const analysis = data.data;
  const pending = analysis?.status === 'PENDING';

  const pending = analysis?.status === 'PENDING';
  useEffect(() => {
    if (pending) router.replace('/saju/analyzing');
  }, [pending, router]);

  if (pending) return <SajuResultSkeleton />;
  if (analysis?.status !== 'COMPLETED' || !analysis.result) {
    return (
      <StateMessage
        role="alert"
        title="돌을 읽지 못했어요"
        description="처음부터 다시 분석해 주세요."
      />
    );
  }
  return <SajuResultView demoId={demoId} name={name} result={analysis.result} />;
}

function MyResult() {
  const { data: myPage } = useGetMyPage();
  const {
    data: { data: analysis },
  } = useGetMySajuAnalysisSuspense();
  if (analysis?.status !== 'COMPLETED' || !analysis.result) {
    return <StateMessage title="아직 사주 정보가 없어요" />;
  }
  return (
    <SajuResultView
      name={myPage?.data?.saju?.name}
      result={analysis.result}
      canChooseWish={false}
    />
  );
}
