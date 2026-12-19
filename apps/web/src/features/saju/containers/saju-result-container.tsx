'use client';

import {
  isLivePublicSaju,
  useGetHome,
  useGetMyPage,
  useGetMySajuAnalysisSuspense,
  useGetSajuAnalysisSuspense,
} from '@moun/api/server';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect } from 'react';

import { ServerErrorState } from '@/shared/components/client-boundary';
import { StateMessage } from '@/shared/components/state-message';
import { readFlowDraft, updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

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
  const concernCategory = useFlowDraft((draft) => draft.concernCategory);
  const { data, refetch } = useGetSajuAnalysisSuspense(requestKey);
  const analysis = data.data;
  const pending = analysis?.status === 'PENDING';

  useEffect(() => {
    if (pending) router.replace('/saju/analyzing');
  }, [pending, router]);

  if (pending) return <SajuResultSkeleton />;
  if (analysis?.status !== 'COMPLETED' || !analysis.result) {
    // Figma 07 A 결과 실패: 이번 흐름의 분석이면 같은 요청 키로 다시 분석하고, 데모 등은 다시 조회한다.
    return (
      <ServerErrorState
        reset={() => {
          if (requestKey !== readFlowDraft().requestKey) return void refetch();
          updateFlowDraft({ submitted: undefined });
          router.replace('/saju/analyzing');
        }}
      />
    );
  }
  return (
    <SajuResultView
      demoId={demoId}
      name={name}
      result={analysis.result}
      // 데모 결과는 사용자의 분야가 아니므로 기본 색으로 둔다.
      concernCategory={demoId ? undefined : concernCategory}
    />
  );
}

function MyResult() {
  const { data: myPage } = useGetMyPage();
  // 마이페이지 응답에는 분야가 없어 홈 응답의 소원 분야를 쓴다.
  const { data: concernCategory } = useGetHome({
    query: { select: (response) => response.data?.wish?.concernCategory },
  });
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
      concernCategory={concernCategory}
      canChooseWish={false}
    />
  );
}
