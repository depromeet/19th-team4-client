'use client';

import { ApiError } from '@moun/api';
import {
  claimSajuAnalysis,
  createWish,
  getGetHomeQueryOptions,
  getGetTodayMissionQueryOptions,
  getOnboardingStatus,
  stackStone,
  type StoneResponse,
} from '@moun/api/server';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useReducedMotion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import {
  FoundationScreen,
  FoundationSkeleton,
} from '@/features/stone/components/foundation-screen';
import { saveDropOrigin, stoneRect } from '@/features/stone/utils/foundation-drop';
import { StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { useFlowDraft, wishFor, type FlowDraft } from '@/shared/stores/flow-draft';

/**
 * 로그인 직후 사주를 계정에 연결하고 고른 소원으로 주춧돌을 받는다.
 * 아직 놓지 않은 주춧돌을 돌려주고, 이미 놓았거나 고른 소원 없이 기존 소원을 이어가면 null 이다.
 * 소원 생성은 같은 내용이면 기존 소원과 주춧돌을 돌려주므로, 새로고침해도 다시 보낼 수 있다.
 */
async function initialize(
  requestKey: string | undefined,
  wish: FlowDraft['wish'],
): Promise<StoneResponse | null> {
  const onboarding = (await getOnboardingStatus()).data;
  if (!onboarding) throw new Error('온보딩 상태를 확인하지 못했어요.');
  if (!onboarding.hasSajuProfile && !requestKey) {
    throw new Error('저장된 사주 분석을 찾지 못했어요.');
  }
  const selectedWish = wish?.requestKey === requestKey ? wish : undefined;
  if (!onboarding.hasActiveWish && !selectedWish) {
    throw new Error('이 사주 분석에서 선택한 소원을 찾지 못했어요.');
  }
  if (!onboarding.hasSajuProfile && requestKey) await claimSajuAnalysis({ requestKey });
  if (!selectedWish) return null;

  const foundation = (await createWish({ content: selectedWish.content })).data?.foundationStone;
  if (!foundation) throw new Error('주춧돌을 확인하지 못했어요.');
  return foundation.status === 'RECEIVED' ? foundation : null;
}

type FoundationContainerProps = {
  /** 저장하다 로그인이 풀렸을 때 다시 로그인하는 버튼 */
  loginActions: ReactNode;
};

export function FoundationContainer({ loginActions }: FoundationContainerProps) {
  const router = useRouter();
  const draftWish = useFlowDraft((draft) => draft.wish);
  const draftName = useFlowDraft((draft) => draft.profile?.name);
  const requestKey = useFlowDraft((draft) => draft.requestKey);
  const initialization = useQuery({
    queryKey: ['foundation-initialization', requestKey, draftWish?.content],
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    queryFn: () => initialize(requestKey, draftWish),
  });
  const foundation = initialization.data;
  const wish = useFlowDraft((draft) => wishFor(draft, draft.requestKey ?? null));

  useEffect(() => {
    if (foundation === null) router.replace('/home');
  }, [foundation, router]);

  const { error, errorUpdatedAt } = initialization;
  const needsLogin = error instanceof ApiError && error.status === 401;
  // 이미 다른 소원을 빌고 있으면 서버가 새 소원을 거절한다. 기존 돌탑을 이어간다고 알린다.
  const hasOtherWish = error instanceof ApiError && error.code === 'WISH_ALREADY_EXISTS';
  const saveFailed = error !== null && !needsLogin && !hasOtherWish;

  // 저장하지 못하면 소원 입력으로 돌려보내 알린다. 쓴 소원은 초안에 남아 있어 바로 다시 시도할 수 있다.
  // 다시 시도하러 돌아온 화면이 지난 실패로 또 돌려보내지 않게, 실패마다 한 번만 보낸다.
  const handledError = useRef(0);
  useEffect(() => {
    if (!saveFailed || handledError.current === errorUpdatedAt) return;
    handledError.current = errorUpdatedAt;
    router.replace(wish ? '/towers/new?saveError=1' : '/towers/new');
  }, [saveFailed, errorUpdatedAt, router, wish]);

  if (needsLogin) {
    return (
      <>
        <StateMessage
          role="alert"
          title="로그인이 필요해요"
          description="다시 로그인하면 소원을 이어서 저장할게요."
        />
        {loginActions}
      </>
    );
  }
  if (hasOtherWish) {
    return (
      <StateMessage
        title="이미 빌고 있는 소원이 있어요"
        description={
          '새로 고른 소원은 저장하지 않았어요.\n지금 쌓고 있는 돌탑을 이어서 보여드릴게요.'
        }
        action={
          <StateMessageButton onClick={() => router.replace('/home')}>
            내 돌탑 보기
          </StateMessageButton>
        }
      />
    );
  }
  // 소원 확인은 사주 연결과 소원 저장을 기다리는 동안 보여준다. 확인할 소원이 없거나 저장하지 못했으면 다른 화면으로 가는 중이다.
  if (!wish || saveFailed || foundation === null) return <FoundationSkeleton />;
  return <FoundationStage wish={wish.content} stone={foundation} previewName={draftName} />;
}

/** 소원 확인을 보여주는 시간 */
const WISH_MS = 4_200;
/** 주춧돌을 보여주는 시간 */
const FOUNDATION_MS = 3_500;
/** 홈으로 떠나기 전에 글자가 사라지는 시간 */
const LEAVE_MS = 200;

type FoundationStageProps = {
  wish: string;
  /** 아직 받는 중이면 undefined */
  stone: StoneResponse | undefined;
  previewName?: string;
};

function FoundationStage({ wish, stone, previewName }: FoundationStageProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const reducedMotion = Boolean(useReducedMotion());
  const stoneRef = useRef<HTMLDivElement>(null);
  const [wishShown, setWishShown] = useState(false);
  const [foundationShown, setFoundationShown] = useState(false);
  const phase = wishShown && stone ? 'foundation' : 'wish';

  const stoneId = stone?.id;
  const { mutate, isError, isSuccess } = useMutation({
    // 2xx 라도 쌓이지 않은 돌이면 실패로 본다.
    mutationFn: async (id: number) => {
      const { data } = await stackStone(id);
      if (data?.status !== 'STACKED') throw new Error('주춧돌을 놓지 못했어요.');
      // 홈에 들어가자마자 돌이 떨어지도록 홈을 미리 받는다. 실패하면 홈이 다시 받는다.
      await queryClient
        .fetchQuery({ ...getGetHomeQueryOptions(), staleTime: 0, retry: false })
        .catch(() => {});
    },
  });

  // 소원 확인을 보는 동안 오늘의 개운법 생성을 미리 시작해 홈 진입 대기를 줄인다.
  useEffect(() => {
    if (stoneId !== undefined) void queryClient.prefetchQuery(getGetTodayMissionQueryOptions());
  }, [queryClient, stoneId]);

  useEffect(() => {
    const timer = setTimeout(() => setWishShown(true), WISH_MS);
    return () => clearTimeout(timer);
  }, []);

  // 주춧돌 화면이 뜨면 돌을 놓는다. 같은 돌을 두 번 놓지 않는다.
  const placedId = useRef<number>(null);
  useEffect(() => {
    if (phase !== 'foundation' || stoneId === undefined) return;
    if (placedId.current !== stoneId) {
      placedId.current = stoneId;
      mutate(stoneId);
    }
    const timer = setTimeout(() => setFoundationShown(true), FOUNDATION_MS);
    return () => clearTimeout(timer);
  }, [mutate, phase, stoneId]);

  const leaving = foundationShown && isSuccess;
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => {
      const image = stoneRef.current?.querySelector('img');
      if (image && !reducedMotion) saveDropOrigin(stoneRect(image));
      router.replace('/home');
    }, LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving, reducedMotion, router]);

  return (
    <FoundationScreen
      phase={phase}
      wish={wish}
      previewName={previewName}
      stone={stone}
      reducedMotion={reducedMotion}
      leaving={leaving}
      stackError={isError}
      onRetry={() => {
        if (stoneId !== undefined) mutate(stoneId);
      }}
      stoneRef={stoneRef}
    />
  );
}
