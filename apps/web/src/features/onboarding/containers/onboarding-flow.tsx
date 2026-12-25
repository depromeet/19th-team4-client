'use client';

import { getOnboardingStatus } from '@moun/api/server';
import * as m from 'motion/react-m';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

import { BirthDateField } from '@/features/onboarding/components/fields/birth-date-field';
import { BirthTimeField } from '@/features/onboarding/components/fields/birth-time-field';
import { ConcernField } from '@/features/onboarding/components/fields/concern-field';
import { NameField } from '@/features/onboarding/components/fields/name-field';
import { QuestionTitle } from '@/features/onboarding/components/question-title';
import { SituationField } from '@/features/onboarding/components/situation-field';
import {
  ONBOARDING_STEPS,
  type QuestionStep,
  type SheetStep,
} from '@/features/onboarding/constants';
import { TermsAgreement } from '@/features/onboarding/containers/terms-agreement';
import {
  readOnboardingForm,
  useOnboardingForm,
} from '@/features/onboarding/hooks/use-onboarding-form';
import { toFlowProfile } from '@/features/onboarding/utils/flow-profile';
import { isValidName } from '@/features/onboarding/utils/name';
import {
  getStepHref,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
} from '@/features/onboarding/utils/steps';
import { BackButton } from '@/shared/components/back-button';
import { BottomSheet } from '@/shared/components/bottom-sheet';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { updateFlowDraft } from '@/shared/stores/flow-draft';
import { cn } from '@/shared/utils/cn';
import { isSubmitEnter } from '@/shared/utils/keyboard';
import { riseIn } from '@/shared/utils/motion';

const QUESTION_COPY: Record<QuestionStep, { title: string; description?: string }> = {
  situation: {
    title: '직장·취업 상황을 알려주세요',
    description: '상황에 따라 풀이가 달라져요',
  },
  concern: {
    title: '어떤 고민인지\n조금 더 알려주세요',
    description: '고민은 아무도 못 봐요. 하늘님만 아는 이야기예요',
  },
  name: { title: '이름을 알려주세요' },
  'birth-date': { title: '생년월일을 알려주세요' },
  'birth-time': { title: '태어난 시간을 알려주세요' },
};

const SHEET_COPY: Record<SheetStep, { title: string; description?: string }> = {
  terms: { title: '사주 풀이를 위해\n약관 동의가 필요해요' },
  account: {
    title: '모운에서 사용할\n계정을 선택해 주세요',
    description: '간편하게 연결하고 시작해요',
  },
};

/** 고른 모습을 잠깐 보여준 뒤 다음으로 넘어간다 */
const PICK_ADVANCE_MS = 380;

/** 로그인되어 있는지. 확인하지 못하면 로그인하지 않은 것으로 본다. */
async function isSignedIn() {
  try {
    return Boolean((await getOnboardingStatus()).data);
  } catch {
    return false;
  }
}

/**
 * 03~09 정보 입력. '다음' 버튼 없이 Enter 나 선택으로 넘어간다.
 * 약관과 계정은 태어난 시간 화면 위에 시트로 뜬다.
 */
export function OnboardingFlow({ loginActions }: { loginActions: ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { form, updateForm } = useOnboardingForm();
  const [genderMissing, setGenderMissing] = useState(false);

  const requestedStep = parseOnboardingStep(searchParams.get('step'));
  const step = resolveAccessibleStep(requestedStep, form);
  const sheet: SheetStep | null = step === 'terms' || step === 'account' ? step : null;
  const question: QuestionStep = step === 'terms' || step === 'account' ? 'birth-time' : step;
  // 시트가 내려가는 동안에도 마지막 내용을 남긴다
  const [lastSheet, setLastSheet] = useState<SheetStep>('terms');
  if (sheet && sheet !== lastSheet) setLastSheet(sheet);
  const shownSheet = sheet ?? lastSheet;

  const advanceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 화면이 바뀌기 전에 Enter 를 또 눌러도 한 번만 넘어간다
  const advanced = useRef(false);
  // 이 화면에서 시트를 열었는지. 로그인에 실패해 돌아온 경우에는 앞 기록이 외부 로그인 화면이다
  const openedSheet = useRef(false);
  useEffect(() => {
    advanced.current = false;
    return () => clearTimeout(advanceTimer.current);
  }, [step]);

  // 앞 단계가 비어 있는 단계로 들어오면 처음 비어 있는 화면으로 돌려보낸다
  useEffect(() => {
    if (step !== requestedStep) router.replace(getStepHref(step));
  }, [requestedStep, router, step]);

  const advance = () => {
    clearTimeout(advanceTimer.current);
    const latest = readOnboardingForm();
    const next = ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(question) + 1];
    if (advanced.current || !next) return;
    if (!isStepComplete(question, latest)) {
      if (question === 'name' && isValidName(latest.name)) setGenderMissing(true);
      return;
    }
    advanced.current = true;
    openedSheet.current = next === 'terms';
    router.push(getStepHref(next));
  };

  const advanceAfterPick = () => {
    clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(advance, PICK_ADVANCE_MS);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isSubmitEnter(event)) return;
    event.preventDefault();
    advance();
  };

  const closeSheet = () => {
    if (openedSheet.current) router.back();
    else router.replace(getStepHref('birth-time'));
    openedSheet.current = false;
  };

  const handleAgreed = async () => {
    // 로그인하러 나갔다 와도 이어서 분석하도록 여기서 저장한다. 이번 온보딩은 직장·취업 고민만 받는다.
    updateFlowDraft({
      profile: toFlowProfile(readOnboardingForm()),
      concernCategory: 'CAREER',
      requestKey: undefined,
      submitted: undefined,
      wish: undefined,
    });
    if (await isSignedIn()) router.push('/saju/analyzing');
    // 약관을 기록에 남기지 않아야 계정 시트를 닫을 때 바로 태어난 시간으로 돌아간다
    else router.replace(getStepHref('account'));
  };

  const renderField = (): ReactNode => {
    switch (question) {
      case 'situation':
        return (
          <SituationField
            value={form.situation}
            onChange={(situation) => updateForm({ situation })}
            onPick={advanceAfterPick}
          />
        );
      case 'concern':
        return (
          <ConcernField
            value={form.concernDetail}
            onChange={(concernDetail) => updateForm({ concernDetail })}
          />
        );
      case 'name':
        return (
          <NameField
            value={form.name}
            onChange={(name) => updateForm({ name })}
            gender={form.gender}
            onGenderChange={(gender) => {
              setGenderMissing(false);
              updateForm({ gender });
            }}
            genderMissing={genderMissing}
          />
        );
      case 'birth-date':
        return (
          <BirthDateField
            value={form.birthDate}
            calendarType={form.calendarType}
            onChange={(birthDate) => updateForm({ birthDate })}
            onCalendarTypeChange={(calendarType) => updateForm({ calendarType })}
            onKeypadDone={advance}
          />
        );
      case 'birth-time':
        return (
          <BirthTimeField
            value={form.birthTime}
            onChange={(birthTime) => updateForm({ birthTime })}
            onUnknownChange={(unknown) => {
              clearTimeout(advanceTimer.current);
              updateForm({ birthTime: unknown ? null : '' });
              if (unknown) advanceAfterPick();
            }}
            onKeypadDone={advance}
          />
        );
    }
  };

  const { title, description } = QUESTION_COPY[question];
  const previous = ONBOARDING_STEPS[ONBOARDING_STEPS.indexOf(question) - 1];

  return (
    <main className="flex flex-1 flex-col">
      <ScreenHeader
        className="-mx-2"
        left={<BackButton fallback={previous ? getStepHref(previous) : '/'} />}
      />

      <m.div
        key={question}
        onKeyDown={handleKeyDown}
        className={cn(
          // 질문의 아래 끝은 화면 아래에서 64px (홈 인디케이터 포함)
          'flex flex-1 flex-col justify-end pt-6 pb-[max(1.875rem,calc(4rem-env(safe-area-inset-bottom)))]',
          description ? 'gap-5' : 'gap-3.5',
        )}
        {...riseIn(0, { duration: 0.55 })}
      >
        <QuestionTitle description={description}>{title}</QuestionTitle>
        {renderField()}
      </m.div>

      <BottomSheet open={sheet !== null} onClose={closeSheet} {...SHEET_COPY[shownSheet]}>
        {shownSheet === 'terms' ? <TermsAgreement onAgreed={handleAgreed} /> : loginActions}
      </BottomSheet>
    </main>
  );
}
