'use client';

import { domMax, LazyMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useState, type FormEvent, type ReactNode } from 'react';

import { BottomActions } from '@/shared/components/layout/bottom-actions';
import { Button } from '@/shared/components/ui/button';
import { IconButton } from '@/shared/components/ui/icon-button';
import { updateFlowDraft } from '@/shared/stores/flow-draft';
import { isOffline } from '@/features/onboarding/api';
import { ConcernField } from '@/features/onboarding/components/concern-field';
import { BirthDateField } from '@/features/onboarding/components/fields/birth-date-field';
import { GenderField } from '@/features/onboarding/components/fields/gender-field';
import { NameField } from '@/features/onboarding/components/fields/name-field';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import { GemIllustration } from '@/shared/components/ui/gem-illustration';
import { TimeField } from '@/shared/components/ui/time-field';
import { Toast } from '@/shared/components/ui/toast';
import { riseIn } from '@/shared/utils/motion';
import {
  FIELD_MESSAGES,
  ONBOARDING_STEPS,
  TOAST_MESSAGES,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import { useToast } from '@/shared/hooks/use-toast';
import { getBirthTimeStatus } from '@/features/onboarding/utils/birth-time';
import { toFlowProfile } from '@/features/onboarding/utils/flow-profile';
import {
  hasAgreedRequiredTerms,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
} from '@/features/onboarding/utils/steps';

const STEP_COPY: Record<OnboardingStep, { title: string; description?: string }> = {
  name: { title: '이름을 알려주세요' },
  'birth-date': { title: '생년월일을 알려주세요' },
  'birth-time': { title: '태어난 시간을 알려주세요' },
  concern: {
    title: '요즘 가장 마음에 걸리는 일은\n무엇인가요?',
    description: '고민에 맞춰 지금 나에게 필요한 기운을 알아봐요',
  },
};

type StackedField = 'birthTime' | 'birthDate' | 'gender' | 'name';

// 새 입력칸이 위에 쌓이고 이전 값도 수정할 수 있다.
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
  const { toast, showToast } = useToast();
  // 시간 모름을 해제하면 직전 입력을 복원한다.
  const [typedBirthTime, setTypedBirthTime] = useState(form.birthTime ?? '');

  const hasAgreed = hasAgreedRequiredTerms(form.agreements);
  const step = parseOnboardingStep(searchParams.get('step'));

  const stepIndex = ONBOARDING_STEPS.indexOf(step);
  const accessible = resolveAccessibleStep(step, form);
  const canProceed = accessible === step && isStepComplete(step, form);
  const copy = STEP_COPY[step];

  // 이전 입력을 고치는 동안에는 단계를 유지한다.
  const checkEntry = useEffectEvent(() => {
    if (!hasAgreed) router.replace('/terms');
    else if (accessible !== step) router.replace(getStepHref(accessible));
  });
  useEffect(() => {
    checkEntry();
  }, [hasAgreed, step]);

  if (!hasAgreed) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canProceed) return;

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
            leapMonth={form.leapMonth}
            onLeapChange={(leapMonth) => updateForm({ leapMonth })}
            onChange={(birthDate) =>
              updateForm({
                birthDate,
                leapMonth: birthDate.slice(0, 7) === form.birthDate.slice(0, 7) && form.leapMonth,
              })
            }
            onCalendarTypeChange={(calendarType) => updateForm({ calendarType, leapMonth: false })}
          />
        );
      case 'birthTime':
        return (
          <TimeField
            value={form.birthTime ?? ''}
            unknown={form.birthTime === null}
            onChange={(birthTime) => {
              setTypedBirthTime(birthTime);
              updateForm({ birthTime });
            }}
            onUnknownChange={(unknown) =>
              updateForm({ birthTime: unknown ? null : typedBirthTime })
            }
            error={
              getBirthTimeStatus(form.birthTime ?? '') === 'out-of-range'
                ? FIELD_MESSAGES.birthTimeOutOfRange
                : undefined
            }
          />
        );
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="relative flex flex-1 flex-col">
      <IconButton
        icon="back"
        aria-label="뒤로 가기"
        onClick={() => router.back()}
        className="absolute top-1.5 -left-1 z-10"
      />

      {/* 셸 좌우 패딩을 벗어나 화면 끝까지 */}
      <GemIllustration className="-mx-6" />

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
            <ConcernField
              value={form.concernCategory}
              onChange={(concernCategory) => updateForm({ concernCategory })}
            />
          </div>
        ) : (
          <LazyMotion features={domMax}>
            <div className="mt-9 flex flex-col gap-4.5">
              {STACKED_FIELDS[step].map((field, index) => (
                <m.div
                  key={field}
                  layout="position"
                  {...(index === 0 ? riseIn(0, { distance: -8, duration: 0.4 }) : {})}
                >
                  {renderField(field)}
                </m.div>
              ))}
            </div>
          </LazyMotion>
        )}
      </div>

      <BottomActions
        sticky={false}
        overlay={toast && <Toast variant={toast.variant}>{toast.message}</Toast>}
      >
        <Button type="submit" disabled={!canProceed}>
          다음
        </Button>
      </BottomActions>
    </form>
  );
}
