'use client';

import { useGetOnboardingStatus } from '@moun/api/server';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

import { isOffline } from '@/features/onboarding/api';
import {
  CategoryFlight,
  type FlightOrigin,
} from '@/features/onboarding/components/category-flight';
import { CategoryList } from '@/features/onboarding/components/category-list';
import { DetailField } from '@/features/onboarding/components/detail-field';
import { BirthDateField } from '@/features/onboarding/components/fields/birth-date-field';
import { BirthTimeField } from '@/features/onboarding/components/fields/birth-time-field';
import { NameField } from '@/features/onboarding/components/fields/name-field';
import { NumberKeypad } from '@/features/onboarding/components/number-keypad';
import { QuestionTitle } from '@/features/onboarding/components/question-title';
import { SituationList } from '@/features/onboarding/components/situation-list';
import {
  CONCERN_OPTIONS,
  TOAST_MESSAGES,
  type OnboardingStep,
} from '@/features/onboarding/constants';
import { TermsSheet } from '@/features/onboarding/containers/terms-sheet';
import { useOnboardingForm } from '@/features/onboarding/hooks/use-onboarding-form';
import type { ConcernCategory, OnboardingForm } from '@/features/onboarding/types';
import {
  CATEGORY_LEAVE,
  categoryEnter,
  FLIGHT_ADVANCE_MS,
  getTitleLead,
  REDUCED_ADVANCE_MS,
} from '@/features/onboarding/utils/category-motion';
import { toFlowProfile } from '@/features/onboarding/utils/flow-profile';
import { pressKeypad, type KeypadKey } from '@/features/onboarding/utils/keypad';
import {
  getNextStep,
  getSituationQuestion,
  getStepHref,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
  resolveSheet,
} from '@/features/onboarding/utils/steps';
import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { BottomSheet } from '@/shared/components/ui/bottom-sheet';
import { Button } from '@/shared/components/ui/button';
import { Toast } from '@/shared/components/ui/toast';
import { useKeyboardInset } from '@/shared/hooks/use-keyboard-inset';
import { useSheetRoute } from '@/shared/hooks/use-sheet-route';
import { useToast } from '@/shared/hooks/use-toast';
import { updateFlowDraft } from '@/shared/stores/flow-draft';
import { cn } from '@/shared/utils/cn';
import { formatDateInput, formatTimeInput } from '@/shared/utils/digit-input';
import { EASE_OUT, riseIn } from '@/shared/utils/motion';

/** 고른 고민 분야가 다음 화면 제목으로 날아가는 중 */
type Flight = {
  category: ConcernCategory;
  label: string;
  origin: FlightOrigin;
  /** 글자가 들어갈 다음 화면 */
  to: OnboardingStep;
  toTitle: string;
};

/** 상황을 고르면 선택된 모습을 잠깐 보여준 뒤 다음 질문으로 넘어간다 */
const PICK_ADVANCE_MS = 380;

function getStepCopy(step: OnboardingStep, form: OnboardingForm) {
  switch (step) {
    case 'category':
      return {
        title: '지금 어떤 이야기가\n가장 궁금하세요?',
        description: '하나를 눌러 시작해 보세요',
      };
    case 'situation':
      return {
        title: getSituationQuestion(form)?.title ?? '',
        description: '상황에 따라 풀이가 달라져요',
      };
    case 'detail': {
      const concern = CONCERN_OPTIONS.find(({ value }) => value === form.concernCategory);
      return {
        // 상황을 이미 고른 분야는 무엇에 대한 고민인지 되묻고, 나머지는 분야 이름으로 묻는다.
        title: `${getSituationQuestion(form) ? '어떤 고민인지' : `${concern?.label} 고민을`}\n조금 더 알려주세요`,
        description: '고민은 아무도 못 봐요. 하늘님만 아는 이야기예요',
      };
    }
    case 'name':
      return { title: '이름과 성별을 알려주세요' };
    case 'birth-date':
      return { title: '생년월일을 알려주세요' };
    case 'birth-time':
      return { title: '태어난 시간을 알려주세요' };
  }
}

/** 분석 화면이 읽을 값을 확정한다. 로그인하러 나갔다 와도 바로 분석할 수 있다 */
function commitDraft(form: OnboardingForm) {
  updateFlowDraft({
    profile: toFlowProfile(form),
    concernCategory: form.concernCategory ?? undefined,
    requestKey: undefined,
    submitted: undefined,
    wish: undefined,
  });
}

/** 정보 입력 화면. 한 화면에 하나씩 묻고, 마지막에 약관 동의와 계정 선택 시트를 차례로 연다. */
export function OnboardingFlow({ accountButtons }: { accountButtons: ReactNode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { form, updateForm } = useOnboardingForm();
  const { toast, showToast } = useToast();
  const { openSheet, closeSheet } = useSheetRoute(getStepHref('birth-time'));
  const isLoggedIn = useGetOnboardingStatus({ query: { retry: false } }).isSuccess;
  const keyboardInset = useKeyboardInset();
  /** 글자를 쓰는 중인 입력칸 */
  const [focusedInput, setFocusedInput] = useState<HTMLInputElement | null>(null);

  const requestedStep = parseOnboardingStep(searchParams.get('step'));
  const step = resolveAccessibleStep(requestedStep, form);
  const sheet = resolveSheet(searchParams.get('sheet'), step, form);
  const canProceed = isStepComplete(step, form);
  const copy = getStepCopy(step, form);

  // 앞 단계가 비어 있는 단계로 들어오면 올바른 화면으로 돌려보낸다.
  const checkEntry = useEffectEvent(() => {
    if (step !== requestedStep) router.replace(getStepHref(step));
  });
  useEffect(() => {
    checkEntry();
  }, [requestedStep]);

  // 자동으로 넘어가기 전에 화면이 바뀌면 취소한다. 사라진 입력칸은 blur 를 알리지 않으므로 포커스도 비운다.
  const pickTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(pickTimer.current);
      setFocusedInput(null);
    },
    [step],
  );

  const reducedMotion = Boolean(useReducedMotion());
  const titleLeadRef = useRef<HTMLSpanElement>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  // 들어갈 화면이 아닌 곳으로 가면(뒤로 가기 등) 날아가던 글자를 지운다.
  const [shownStep, setShownStep] = useState(step);
  if (shownStep !== step) {
    setShownStep(step);
    if (flight && flight.to !== step) setFlight(null);
  }
  // 다른 페이지로 떠나 화면이 숨겨질 때도 지워야 돌아왔을 때 남지 않는다.
  useEffect(() => () => setFlight(null), []);

  const checkOnline = () => {
    if (!isOffline()) return true;
    showToast(TOAST_MESSAGES.offline, 'offline');
    return false;
  };

  const goAnalyzing = (next: OnboardingForm, navigate: 'push' | 'replace') => {
    commitDraft(next);
    router[navigate]('/saju/analyzing');
  };

  /** next 는 방금 바꾼 값까지 담은 입력값이다. (화면의 form 은 아직 이전 값일 수 있다) */
  const proceed = (next: OnboardingForm) => {
    if (!checkOnline()) {
      setFlight(null);
      return;
    }
    const nextStep = getNextStep(step, next);
    if (nextStep) {
      router.push(getStepHref(nextStep));
    } else if (!next.agreed) {
      openSheet(getStepHref(step, 'terms'));
    } else if (!isLoggedIn) {
      commitDraft(next);
      openSheet(getStepHref(step, 'account'));
    } else {
      goAnalyzing(next, 'push');
    }
  };

  const proceedWith = (patch: Partial<OnboardingForm>) => {
    updateForm(patch);
    proceed({ ...form, ...patch });
  };

  /** 값을 고르고 delay 뒤에 넘어간다. 넘어갈 수 없으면 false */
  const pick = (patch: Partial<OnboardingForm>, delay = PICK_ADVANCE_MS) => {
    updateForm(patch);
    clearTimeout(pickTimer.current);
    if (!checkOnline()) return false;
    pickTimer.current = setTimeout(() => proceed({ ...form, ...patch }), delay);
    return true;
  };

  const pickCategory = (category: ConcernCategory, labelElement: HTMLElement) => {
    if (flight) return;
    // 분야를 바꾸면 이전 분야에 맞춰 답한 내용은 지운다.
    const patch: Partial<OnboardingForm> =
      category === form.concernCategory
        ? { concernCategory: category }
        : { concernCategory: category, situation: null, detail: '' };
    if (!pick(patch, reducedMotion ? REDUCED_ADVANCE_MS : FLIGHT_ADVANCE_MS)) return;

    const next = { ...form, ...patch };
    const to = getNextStep('category', next);
    if (reducedMotion || !to) return;
    const rect = labelElement.getBoundingClientRect();
    // 손이 닿아 커진 만큼(scale) 글자 크기에 곱한다.
    const scale = labelElement.offsetWidth ? rect.width / labelElement.offsetWidth : 1;
    setFlight({
      category,
      label: labelElement.textContent,
      origin: {
        left: rect.left,
        centerY: rect.top + rect.height / 2,
        fontSize: parseFloat(getComputedStyle(labelElement).fontSize) * scale,
      },
      to,
      toTitle: getStepCopy(to, next).title,
    });
  };

  // 약관 시트의 기록 자리를 물려받아, 뒤로 가면 태어난 시간 화면으로 간다.
  const handleAgreed = () => {
    if (isLoggedIn) {
      goAnalyzing(form, 'replace');
      return;
    }
    commitDraft(form);
    router.replace(getStepHref('birth-time', 'account'));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (canProceed) proceed(form);
  };

  const renderField = (): ReactNode => {
    switch (step) {
      case 'category':
        return (
          <CategoryList
            value={form.concernCategory}
            flying={flight?.category ?? null}
            reducedMotion={reducedMotion}
            onPick={pickCategory}
          />
        );
      case 'situation':
        return (
          <SituationList
            label={copy.title}
            options={getSituationQuestion(form)?.options ?? []}
            value={form.situation}
            onPick={(situation) => pick({ situation })}
          />
        );
      case 'detail':
        return <DetailField value={form.detail} onChange={(detail) => updateForm({ detail })} />;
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
            onChange={(birthTime) => updateForm({ birthTime })}
            onUnknown={() => proceedWith({ birthTime: null })}
          />
        );
    }
  };

  const isCategory = step === 'category';
  const landing = flight !== null && !isCategory;
  const titleLead = flight ? getTitleLead(flight.label, flight.toTitle) : '';
  const titleEnter = categoryEnter(0);
  const isBirthStep = step === 'birth-date' || step === 'birth-time';
  // 생년월일·시간은 숫자 키패드로 쓴다. 시트가 열리면 '다음'과 함께 내려간다.
  const showKeypad = isBirthStep && focusedInput !== null && !sheet;
  // 키패드와 함께 올라오고, 다 채운 뒤에는 키패드를 내려도 남는다.
  const showNext = !sheet && (showKeypad || ((isBirthStep || step === 'name') && canProceed));

  const handleKeypad = (key: KeypadKey) => {
    if (!focusedInput) return;
    const isDate = step === 'birth-date';
    const { value, selectionStart, selectionEnd } = focusedInput;
    const next = pressKeypad(
      value,
      { start: selectionStart ?? value.length, end: selectionEnd ?? value.length },
      key,
      isDate ? formatDateInput : formatTimeInput,
    );
    // 바꾼 값이 입력칸에 들어간 뒤 커서를 옮겨야, 이어서 누른 키가 알맞은 자리에 들어간다.
    flushSync(() => updateForm(isDate ? { birthDate: next.value } : { birthTime: next.value }));
    focusedInput.setSelectionRange(next.caret, next.caret);
  };

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit}
        // 배경(OnboardingBackdrop)의 그라데이션이 키패드만큼 올라간다.
        data-keypad={showKeypad || undefined}
        className="flex flex-1 flex-col"
        // 셸이 이미 띄운 하단 safe-area 만큼은 뺀다.
        style={{
          paddingBottom: `max(0px, calc(${keyboardInset}px - env(safe-area-inset-bottom)))`,
        }}
      >
        <ScreenHeader left={<BackButton fallback="/" />} />

        <m.div
          key={step}
          className={cn(
            'flex flex-1 flex-col',
            isCategory ? 'justify-center pb-14' : 'justify-end pt-6',
            step === 'detail' || showNext ? 'pb-4' : !isCategory && 'pb-7.5',
          )}
          // 고민 분야는 안의 글자가 하나씩 떠오른다. 글자가 날아오는 화면은 놓일 자리가 움직이지 않게 나타나기만 한다.
          {...(isCategory
            ? { initial: false }
            : riseIn(0, { duration: 0.55, distance: landing ? 0 : 16 }))}
        >
          <div className="relative">
            {toast && (
              <div className="absolute -inset-x-2 bottom-full mb-6">
                <Toast variant={toast.variant}>{toast.message}</Toast>
              </div>
            )}
            {isCategory ? (
              <m.div
                initial={reducedMotion ? false : titleEnter.initial}
                animate={flight ? CATEGORY_LEAVE.up : titleEnter.animate}
              >
                <QuestionTitle description={copy.description} className="text-center">
                  {copy.title}
                </QuestionTitle>
              </m.div>
            ) : (
              <QuestionTitle
                description={copy.description}
                incoming={flight ? { lead: titleLead, ref: titleLeadRef } : undefined}
              >
                {copy.title}
              </QuestionTitle>
            )}
          </div>
          <div
            className={cn(isCategory ? 'mt-9' : copy.description ? 'mt-5' : 'mt-3.5')}
            // 알약 안의 숨은 라디오가 아니라 글자를 쓰는 칸만 센다.
            onFocus={({ target }) =>
              setFocusedInput(
                target instanceof HTMLInputElement && target.type === 'text' ? target : null,
              )
            }
            onBlur={() => setFocusedInput(null)}
          >
            {renderField()}
          </div>
        </m.div>

        {step === 'detail' && (
          <button
            type="button"
            onClick={() => proceedWith({ detail: '' })}
            className="mb-4 h-11 cursor-pointer self-center px-4 text-body-lg tracking-[-0.02em] text-label-alternative focus-visible:outline-2 focus-visible:outline-line-focus"
          >
            건너뛰기
          </button>
        )}
        {showNext && (
          // 키보드를 내리지 않고 누를 수 있게 포커스를 지킨다.
          <div
            className={cn('-mx-2', showKeypad ? 'pb-2' : 'pb-4')}
            onMouseDown={(event) => event.preventDefault()}
          >
            <Button type="submit" disabled={!canProceed}>
              다음
            </Button>
          </div>
        )}
        <AnimatePresence initial={false}>
          {showKeypad && (
            <m.div
              key="keypad"
              className="-mx-6 -mb-[env(safe-area-inset-bottom)] shrink-0 overflow-hidden"
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
            >
              <NumberKeypad onKey={handleKeypad} />
            </m.div>
          )}
        </AnimatePresence>
      </form>

      {flight && (
        <CategoryFlight
          label={flight.label}
          lead={titleLead}
          origin={flight.origin}
          landing={landing}
          targetRef={titleLeadRef}
          onLanded={() => setFlight(null)}
        />
      )}
      <TermsSheet open={sheet === 'terms'} onClose={closeSheet} onAgreed={handleAgreed} />
      <BottomSheet
        open={sheet === 'account'}
        onClose={closeSheet}
        title={'모운에서 사용할\n계정을 선택해 주세요'}
        description="간편하게 연결하고 시작해요"
      >
        {accountButtons}
      </BottomSheet>
    </>
  );
}
