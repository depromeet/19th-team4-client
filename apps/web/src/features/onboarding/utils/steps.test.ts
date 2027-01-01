import { INITIAL_ONBOARDING_FORM, NAME_MAX_LENGTH } from '@/features/onboarding/constants';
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
    const name = '가'.repeat(NAME_MAX_LENGTH);
    expect(isStepComplete('name', { ...filledForm, name: ` ${name} ` })).toBe(true);
    expect(isStepComplete('name', { ...filledForm, name: name + '나' })).toBe(false);
  });

  it('생년월일은 선택한 달력 기준으로 확인한다', () => {
    const form = { ...filledForm, birthDate: '2001.02.30' };
    expect(isStepComplete('birth-date', { ...form, calendarType: 'SOLAR' })).toBe(false);
    expect(isStepComplete('birth-date', { ...form, calendarType: 'LUNAR' })).toBe(true);
  });

  it('태어난 시간 단계는 시간 모름을 고르면 시간 없이도 통과한다', () => {
    const form = { ...filledForm, birthTime: '' };
    expect(isStepComplete('birth-time', form)).toBe(false);
    expect(isStepComplete('birth-time', { ...form, birthTime: null })).toBe(true);
  });

  it('고민 분야 단계는 분야를 골라야 통과한다', () => {
    expect(isStepComplete('concern', filledForm)).toBe(false);
    expect(isStepComplete('concern', { ...filledForm, concernCategory: 'CAREER' })).toBe(true);
  });
});

describe('parseOnboardingStep', () => {
  it('알 수 없는 값이면 첫 단계로 본다', () => {
    expect(parseOnboardingStep('birth-time')).toBe('birth-time');
    expect(parseOnboardingStep('unknown')).toBe('name');
    expect(parseOnboardingStep(null)).toBe('name');
  });
});

describe('resolveAccessibleStep', () => {
  it('앞 단계가 모두 채워졌으면 요청한 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('concern', filledForm)).toBe('concern');
  });

  it('앞 단계가 비어 있으면 처음 비어 있는 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('concern', INITIAL_ONBOARDING_FORM)).toBe('name');
    expect(resolveAccessibleStep('concern', { ...filledForm, birthDate: '2001.02.30' })).toBe(
      'birth-date',
    );
  });
});
