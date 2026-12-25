'use client';

import * as m from 'motion/react-m';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { updateFlowDraft } from '@/shared/stores/flow-draft';
import { isOffline } from '@/features/onboarding/api';
import { ConcernField } from '@/features/onboarding/components/concern-field';
import { BirthDateField } from '@/features/onboarding/components/fields/birth-date-field';
import { BirthTimeField } from '@/features/onboarding/components/fields/birth-time-field';
import { NameField } from '@/features/onboarding/components/fields/name-field';
import { QuestionTitle } from '@/features/onboarding/components/question-title';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import { Toast } from '@/shared/components/ui/toast';
import { cn } from '@/shared/utils/cn';
import { riseIn } from '@/shared/utils/motion';
import {
  ONBOARDING_STEPS,
  TOAST_MESSAGES,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import { useToast } from '@/shared/hooks/use-toast';
import { toFlowProfile } from '@/features/onboarding/utils/flow-profile';
import {
  hasAgreedRequiredTerms,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
} from '@/features/onboarding/utils/steps';

const STEP_COPY: Record<OnboardingStep, { title: string; description?: string }> = {
  concern: {
    title: '요즘 가장 마음에 걸리는 일은\n무엇인가요?',
    description: '고민에 맞춰 지금 나에게 필요한 기운을 알아봐요',
  },
  name: { title: '이름과 성별을 알려주세요' },
  'birth-date': { title: '생년월일을 알려주세요' },
  'birth-time': { title: '태어난 시간을 알려주세요' },
};

/** 고민을 고르면 선택된 모습을 잠깐 보여준 뒤 다음 질문으로 넘어간다 */
const PICK_ADVANCE_MS = 380;

function getStepHref(step: OnboardingStep) {
  return step === ONBOARDING_STEPS[0] ? '/onboarding' : (`/onboarding?step=${step}` as const);
}

export function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { form, updateForm } = useOnboardingForm();
  const { toast, showToast } = useToast();
  // 시간 모름을 풀면 되살릴 값. 화면 상태라 새로고침하면 남지 않는다
  const [typedBirthTime, setTypedBirthTime] = useState(form.birthTime ?? '');

  const hasAgreed = hasAgreedRequiredTerms(form.agreements);
  const requestedStep = parseOnboardingStep(searchParams.get('step'));
  const step = resolveAccessibleStep(requestedStep, form);
  const stepIndex = ONBOARDING_STEPS.indexOf(step);
  const canProceed = isStepComplete(step, form);
  const copy = STEP_COPY[step];

  // 자동으로 넘어가기 전에 화면이 바뀌면 취소한다
  const pickTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(pickTimer.current), [step]);

  // 약관 동의 없이 들어왔거나, 앞 단계가 비어 있는 단계로 들어오면 올바른 화면으로 돌려보낸다
  useEffect(() => {
    if (!hasAgreed) {
      router.replace('/terms');
    } else if (step !== requestedStep) {
      router.replace(getStepHref(step));
    }
  }, [hasAgreed, requestedStep, router, step]);

  if (!hasAgreed) {
    return null;
  }

  const handlePick = () => {
    clearTimeout(pickTimer.current);
    pickTimer.current = setTimeout(() => router.push(getStepHref('name')), PICK_ADVANCE_MS);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) {
      return;
    }

    clearTimeout(pickTimer.current);
    const nextStep = ONBOARDING_STEPS[stepIndex + 1];
    if (nextStep) {
      router.push(getStepHref(nextStep));
      return;
    }

    if (isOffline()) {
      showToast(TOAST_MESSAGES.offline, 'offline');
      return;
    }

    const profile = toFlowProfile(form);
    if (!profile || !form.concernCategory) {
      showToast(TOAST_MESSAGES.analysisRequestFailed, 'error');
      return;
    }

    updateFlowDraft({
      profile,
      concernCategory: form.concernCategory,
      requestKey: undefined,
      submitted: undefined,
      wish: undefined,
    });
    router.push('/saju/analyzing');
  };

  const renderField = (): ReactNode => {
    switch (step) {
      case 'concern':
        return (
          <ConcernField
            value={form.concernCategory}
            onChange={(concernCategory) => updateForm({ concernCategory })}
            onPick={handlePick}
          />
        );
      case 'name':
        return (
          <NameField
            value={form.name}
            onChange={(name) => updateForm({ name })}
            gender={form.gender}
            onGenderChange={(gender) => updateForm({ gender })}
          />
        );
      case 'birth-date':
        return (
          <BirthDateField
            value={form.birthDate}
            calendarType={form.calendarType}
            onChange={(birthDate) => updateForm({ birthDate })}
            onCalendarTypeChange={(calendarType) => updateForm({ calendarType })}
          />
        );
      case 'birth-time':
        return (
          <BirthTimeField
            value={form.birthTime}
            onChange={(birthTime) => {
              setTypedBirthTime(birthTime);
              updateForm({ birthTime });
            }}
            onUnknownChange={(unknown) =>
              updateForm({ birthTime: unknown ? null : typedBirthTime })
            }
          />
        );
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col">
      <ScreenHeader
        left={<IconButton icon="back" aria-label="뒤로 가기" onClick={() => router.back()} />}
      />

      <m.div
        key={step}
        className={cn(
          'flex flex-1 flex-col justify-end pt-6 pb-6',
          step === 'concern' ? 'gap-5' : 'gap-3.5',
        )}
        {...riseIn(0, { duration: 0.55 })}
      >
        <QuestionTitle description={copy.description}>{copy.title}</QuestionTitle>
        {renderField()}
      </m.div>

      <BottomActions overlay={toast && <Toast variant={toast.variant}>{toast.message}</Toast>}>
        <Button type="submit" disabled={!canProceed}>
          다음
        </Button>
      </BottomActions>
    </form>
  );
}
