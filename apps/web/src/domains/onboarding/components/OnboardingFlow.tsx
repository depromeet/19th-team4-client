'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';

import { BottomActions } from '@/components/layout/BottomActions';
import { isOffline, requestSajuAnalysis } from '@/domains/onboarding/api';
import { ConcernField } from '@/domains/onboarding/components/ConcernField';
import { BirthDateField } from '@/domains/onboarding/components/fields/BirthDateField';
import { BirthTimeField } from '@/domains/onboarding/components/fields/BirthTimeField';
import { GenderField } from '@/domains/onboarding/components/fields/GenderField';
import { NameField } from '@/domains/onboarding/components/fields/NameField';
import { OnboardingHero } from '@/domains/onboarding/components/OnboardingHero';
import { useOnboardingForm } from '@/domains/onboarding/components/OnboardingFormProvider';
import { BackButton } from '@/domains/onboarding/components/ui/BackButton';
import { CtaButton } from '@/domains/onboarding/components/ui/CtaButton';
import { Toast } from '@/domains/onboarding/components/ui/Toast';
import {
  ONBOARDING_STEPS,
  TOAST_MESSAGES,
  type OnboardingStep,
} from '@/domains/onboarding/constants';
import { useToast } from '@/domains/onboarding/hooks/useToast';
import {
  hasAgreedRequiredTerms,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
} from '@/domains/onboarding/utils/steps';

const STEP_COPY: Record<OnboardingStep, { title: string; description?: string }> = {
  name: { title: '이름을 알려주세요' },
  'birth-date': { title: '언제 태어났어요?' },
  'birth-time': { title: '몇 시에 태어났어요?', description: '태어난 시간까지 알면 돌이 더 선명해져요' },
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
  return step === ONBOARDING_STEPS[0] ? '/onboarding' : `/onboarding?step=${step}`;
}

export function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { form, updateForm } = useOnboardingForm();
  const { toastMessage, showToast } = useToast();
  const [isRequesting, setIsRequesting] = useState(false);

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

  // 사주 분석을 요청하고 로딩 화면으로 이동한다. 실패하면 화면과 입력값을 그대로 두고 Toast 로 알린다
  const requestAnalysis = async (concern: typeof form.concern) => {
    if (isOffline()) {
      showToast(TOAST_MESSAGES.offline);
      return;
    }

    setIsRequesting(true);
    try {
      await requestSajuAnalysis({ ...form, concern });
      router.push('/analyzing');
    } catch {
      showToast(TOAST_MESSAGES.analysisRequestFailed);
    } finally {
      setIsRequesting(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed || isRequesting) {
      return;
    }

    const nextStep = ONBOARDING_STEPS[stepIndex + 1];
    if (nextStep) {
      router.push(getStepHref(nextStep));
    } else {
      void requestAnalysis(form.concern);
    }
  };

  const handleSkipConcern = () => {
    updateForm({ concern: null });
    void requestAnalysis(null);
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
        <CtaButton type="submit" disabled={!canProceed} loading={isRequesting}>
          다음
        </Button>
        {step === 'concern' && (
          <CtaButton variant="sub" disabled={isRequesting} onClick={handleSkipConcern}>
            건너뛰기
          </Button>
        )}
      </BottomActions>
    </form>
  );
}
