import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import {
  hasAgreedRequiredTerms,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
} from '@/features/onboarding/utils/steps';

const filledForm: OnboardingForm = {
  ...INITIAL_ONBOARDING_FORM,
  name: '김하늘',
  gender: 'FEMALE',
  birthDate: '2001.01.18',
  birthTime: '21:05',
  concernCategory: 'CAREER',
};

describe('hasAgreedRequiredTerms', () => {
  it('필수 약관에 모두 동의해야 통과하고 선택 약관은 상관없다', () => {
    const agreements = { privacy: true, service: true, age: true, marketing: false };
    expect(hasAgreedRequiredTerms(agreements)).toBe(true);
    expect(hasAgreedRequiredTerms({ ...agreements, age: false })).toBe(false);
  });
});

describe('isStepComplete', () => {
  it('이름 단계는 허용 문자로 된 이름과 성별이 필요하다', () => {
    expect(isStepComplete('name', { ...filledForm, name: '  ' })).toBe(false);
    expect(isStepComplete('name', { ...filledForm, name: '김하늘2!' })).toBe(false);
    expect(isStepComplete('name', { ...filledForm, gender: null })).toBe(false);
    expect(isStepComplete('name', filledForm)).toBe(true);
  });

  it('태어난 시간 단계는 시간 모름을 고르면 시간 없이도 통과한다', () => {
    const form = { ...filledForm, birthTime: '' };
    expect(isStepComplete('birth-time', form)).toBe(false);
    expect(isStepComplete('birth-time', { ...form, birthTime: null })).toBe(true);
  });

  it('고민 분야 단계는 분야를 골라야 통과한다', () => {
    expect(isStepComplete('concern', { ...filledForm, concernCategory: null })).toBe(false);
    expect(isStepComplete('concern', filledForm)).toBe(true);
  });
});

describe('parseOnboardingStep', () => {
  it('알 수 없는 값이면 첫 단계로 본다', () => {
    expect(parseOnboardingStep('birth-time')).toBe('birth-time');
    expect(parseOnboardingStep('unknown')).toBe('concern');
    expect(parseOnboardingStep(null)).toBe('concern');
  });
});

describe('resolveAccessibleStep', () => {
  it('앞 단계가 모두 채워졌으면 요청한 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('birth-time', filledForm)).toBe('birth-time');
  });

  it('앞 단계가 비어 있으면 처음 비어 있는 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('birth-time', INITIAL_ONBOARDING_FORM)).toBe('concern');
    expect(resolveAccessibleStep('birth-time', { ...filledForm, birthDate: '2001.02.30' })).toBe(
      'birth-date',
    );
  });
});
