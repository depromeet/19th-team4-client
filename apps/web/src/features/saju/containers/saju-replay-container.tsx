'use client';

import { useGetMyPage, useGetMySajuAnalysisSuspense } from '@moun/api/server';

import { StateMessage } from '@/shared/components/state-message';

import { SajuResultView } from '../components/saju-result-view';

export function SajuReplayContainer() {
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
