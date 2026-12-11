'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, type FormEvent, type ReactNode } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { updateFlowDraft } from '@/shared/stores/flow-draft';
import { isOffline } from '@/features/onboarding/api';
import { ConcernField } from '@/features/onboarding/components/concern-field';
import { BirthDateField } from '@/features/onboarding/components/fields/birth-date-field';
import { BirthTimeField } from '@/features/onboarding/components/fields/birth-time-field';
import { GenderField } from '@/features/onboarding/components/fields/gender-field';
import { NameField } from '@/features/onboarding/components/fields/name-field';
import { OnboardingHero } from '@/features/onboarding/components/onboarding-hero';
import { useOnboardingForm } from '@/features/onboarding/containers/onboarding-form-provider';
import { Toast } from '@/features/onboarding/components/ui/toast';
import {
  ONBOARDING_STEPS,
  TOAST_MESSAGES,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import { useToast } from '@/features/onboarding/hooks/use-toast';
import { getAnalyzingHref, toFlowProfile } from '@/features/onboarding/utils/flow-profile';
import {
  hasAgreedRequiredTerms,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
} from '@/features/onboarding/utils/steps';

const STEP_COPY: Record<OnboardingStep, { title: string; description?: string }> = {
  name: { title: '이름을 알려주세요' },
  'birth-date': { title: '언제 태어났어요?' },
  'birth-time': {
    title: '몇 시에 태어났어요?',
    description: '태어난 시간까지 알면 돌이 더 선명해져요',
  },
  concern: {
    title: '요즘 가장 마음 쓰이는 건\n어떤 쪽이에요?',
    description: '고른 쪽을 중심으로 사주를 풀어드릴게요',
  },
};

type StackedField = 'birthTime' | 'birthDate' | 'gender' | 'name';

/**
 * 단계별로 보여줄 입력칸 (위에서부터).
 * 새 단계의 칸이 맨 위에 등장하고, 입력을 마친 항목은 아래에 누적되어 그 자리에서 고칠 수 있다.
 * 고민 분야 단계는 입력칸 대신 카드 목록을 보여준다.
 */
const STACKED_FIELDS: Record<Exclude<OnboardingStep, 'concern'>, readonly StackedField[]> = {
  name: ['gender', 'name'],
  'birth-date': ['birthDate', 'gender', 'name'],
  'birth-time': ['birthTime', 'birthDate', 'gender', 'name'],
};

function getStepHref(step: OnboardingStep) {
  return step === ONBOARDING_STEPS[0] ? '/onboarding' : (`/onboarding?step=${step}` as const);
}

export function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { form, updateForm } = useOnboardingForm();
  const { toastMessage, showToast } = useToast();

  const hasAgreed = hasAgreedRequiredTerms(form.agreements);
  const requestedStep = parseOnboardingStep(searchParams.get('step'));
  const step = resolveAccessibleStep(requestedStep, form);
  const stepIndex = ONBOARDING_STEPS.indexOf(step);
  const canProceed = isStepComplete(step, form);
  const copy = STEP_COPY[step];

  // 약관 동의 없이 들어왔거나(새로고침 등), 앞 단계가 비어 있는 단계로 들어오면 올바른 화면으로 돌려보낸다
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

  // 입력값을 흐름 초안에 넣고 사주 분석 로딩 화면으로 이동한다. (분석 요청과 실패 안내는 그 화면이 맡는다)
  const requestAnalysis = (concern: typeof form.concern) => {
    if (isOffline()) {
      showToast(TOAST_MESSAGES.offline);
      return;
    }

    const profile = toFlowProfile({ ...form, concern });
    if (!profile) {
      showToast(TOAST_MESSAGES.analysisRequestFailed);
      return;
    }

    updateFlowDraft({ profile, readingId: undefined });
    router.push(getAnalyzingHref(concern));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) {
      return;
    }

    const nextStep = ONBOARDING_STEPS[stepIndex + 1];
    if (nextStep) {
      router.push(getStepHref(nextStep));
    } else {
      requestAnalysis(form.concern);
    }
  };

  const handleSkipConcern = () => {
    updateForm({ concern: null });
    requestAnalysis(null);
  };

  const renderField = (field: StackedField): ReactNode => {
    switch (field) {
      case 'name':
        return <NameField value={form.name} onChange={(name) => updateForm({ name })} />;
      case 'gender':
        return <GenderField value={form.gender} onChange={(gender) => updateForm({ gender })} />;
      case 'birthDate':
        return (
          <BirthDateField
            value={form.birthDate}
            calendarType={form.calendarType}
            onChange={(birthDate) => updateForm({ birthDate })}
            onCalendarTypeChange={(calendarType) => updateForm({ calendarType })}
          />
        );
      case 'birthTime':
        return (
          <BirthTimeField
            value={form.birthTime}
            isUnknown={form.isBirthTimeUnknown}
            onChange={(birthTime) => updateForm({ birthTime })}
            onUnknownChange={(isBirthTimeUnknown) =>
              updateForm({
                isBirthTimeUnknown,
                birthTime: isBirthTimeUnknown ? '' : '',
              })
            }
          />
        );
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="relative flex flex-1 flex-col">
      {/* Top Bar (Sub): 상태바 아래 56px, 좌우 20px 여백 */}
      <IconButton
        icon="back"
        aria-label="뒤로 가기"
        onClick={() => router.back()}
        className="absolute top-1.5 -left-1 z-10 backdrop-blur-[10px]"
      />

      <OnboardingHero />

      <div className="relative">
        <div className="flex flex-col gap-2">
          <h1 className="text-headline font-semibold whitespace-pre-line text-label-strong">
            {copy.title}
          </h1>
          {copy.description && (
            <p className="text-body-md font-normal text-label-alternative">{copy.description}</p>
          )}
        </div>

        {step === 'concern' ? (
          <div className="mt-8">
            <ConcernField value={form.concern} onChange={(concern) => updateForm({ concern })} />
          </div>
        ) : (
          <div className="mt-9 flex flex-col gap-4.5">
            {STACKED_FIELDS[step].map((field, index) => (
              <div
                // 단계가 바뀌면 맨 위 칸을 새로 그려 위에서 등장하는 애니메이션을 다시 보여준다
                key={index === 0 ? `${step}-${field}` : field}
                className={index === 0 ? 'motion-safe:animate-field-in' : undefined}
              >
                {renderField(field)}
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomActions overlay={toastMessage && <Toast message={toastMessage} />}>
        <Button type="submit" disabled={!canProceed}>
          다음
        </Button>
        {step === 'concern' && (
          <Button variant="sub" onClick={handleSkipConcern}>
            건너뛰기
          </Button>
        )}
      </BottomActions>
    </form>
  );
}
