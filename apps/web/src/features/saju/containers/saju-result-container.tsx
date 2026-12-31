'use client';

import {
  type SajuAnalysisResult,
  useGetMySajuAnalysisSuspense,
  useGetSajuAnalysisSuspense,
} from '@moun/api/server';
import { useSuspenseQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { use, useEffect, useMemo } from 'react';

import { isApiMockingEnabled } from '@/shared/apis/mocking';
import { ServerErrorState } from '@/shared/components/client-boundary';
import { StateMessage } from '@/shared/components/state-message';
import { readFlowDraft, updateFlowDraft, useFlowDraft } from '@/shared/stores/flow-draft';

import { PlainBackdrop } from '../components/plain-backdrop';
import { type ResultViewer, SajuResultView } from '../components/saju-result-view';
import { toResultView } from '../utils/result-view';
import { stonesQuery } from '../utils/stone-images';

export function SajuResultContainer({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const activeRequestKey = useFlowDraft((draft) => draft.requestKey);
  const demoId = isApiMockingEnabled && id.startsWith('reading-') ? id : undefined;
  const requestKey = id === 'result' ? activeRequestKey : demoId;

  if (!requestKey) {
    return (
      <PlainBackdrop>
        <StateMessage
          title="먼저 사주를 읽어주세요"
          action={
            <Link href="/" className="text-body-md-strong text-accent-normal underline">
              처음으로
            </Link>
          }
        />
      </PlainBackdrop>
    );
  }
  return <PublicResult requestKey={requestKey} demoId={demoId} />;
}

export function ResultError({ reset }: { reset: () => void }) {
  return (
    <PlainBackdrop>
      <ServerErrorState reset={reset} />
    </PlainBackdrop>
  );
}

function PublicResult({ requestKey, demoId }: { requestKey: string; demoId?: string }) {
  const router = useRouter();
  const { data, refetch } = useGetSajuAnalysisSuspense(requestKey);
  const analysis = data.data;
  const pending = analysis?.status === 'PENDING';

  useEffect(() => {
    if (pending) router.replace('/saju/analyzing');
  }, [pending, router]);

  if (pending) return null;
  if (analysis?.status !== 'COMPLETED' || !analysis.result) {
    // Figma 07 A 결과 실패: 이번 흐름의 분석이면 같은 요청 키로 다시 분석하고, 데모 등은 다시 조회한다.
    return (
      <ResultError
        reset={() => {
          if (requestKey !== readFlowDraft().requestKey) return void refetch();
          updateFlowDraft({ submitted: undefined });
          router.replace('/saju/analyzing');
        }}
      />
    );
  }
  return (
    <Result
      result={analysis.result}
      // 공유 링크로 여는 API 가 생기기 전까지는 예시 주소로만 볼 수 있다.
      viewer={
        demoId === 'reading-shared'
          ? { kind: 'shared' }
          : {
              kind: 'owner',
              wishHref: demoId
                ? `/towers/new?reading=${encodeURIComponent(demoId)}`
                : '/towers/new',
            }
      }
    />
  );
}

/** 마이페이지에서 다시 보는 내 결과 */
export function MySajuResultContainer() {
  const {
    data: { data: analysis },
  } = useGetMySajuAnalysisSuspense();
  if (analysis?.status !== 'COMPLETED' || !analysis.result) {
    return (
      <PlainBackdrop>
        <StateMessage title="아직 사주 정보가 없어요" />
      </PlainBackdrop>
    );
  }
  return <Result result={analysis.result} viewer={{ kind: 'revisit' }} />;
}

function Result({ result, viewer }: { result: SajuAnalysisResult; viewer: ResultViewer }) {
  // Activity 가 보존한 화면은 뒤로/앞으로 갈 때만 이어서 본다. 새로 들어오면 첫 화면부터 시작한다.
  const { bfcacheId } = useRouter();
  const view = useMemo(() => toResultView(result), [result]);
  const { data: stones } = useSuspenseQuery(stonesQuery(view.stones));
  return <SajuResultView key={bfcacheId} view={view} stones={stones} viewer={viewer} />;
}
