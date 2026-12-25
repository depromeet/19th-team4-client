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
  situation: 'EMPLOYED',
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

  it('상황 단계는 하나를 골라야 통과한다', () => {
    expect(isStepComplete('situation', { ...filledForm, situation: null })).toBe(false);
    expect(isStepComplete('situation', filledForm)).toBe(true);
  });

  it('고민 단계는 비워 둬도 되고 50자를 넘으면 막는다', () => {
    expect(isStepComplete('concern', filledForm)).toBe(true);
    expect(isStepComplete('concern', { ...filledForm, concernDetail: '가'.repeat(50) })).toBe(true);
    expect(isStepComplete('concern', { ...filledForm, concernDetail: '가'.repeat(51) })).toBe(
      false,
    );
  });
});

describe('parseOnboardingStep', () => {
  it('알 수 없는 값이면 첫 단계로 본다', () => {
    expect(parseOnboardingStep('birth-time')).toBe('birth-time');
    expect(parseOnboardingStep('unknown')).toBe('situation');
    expect(parseOnboardingStep(null)).toBe('situation');
  });
});

describe('resolveAccessibleStep', () => {
  it('앞 단계가 모두 채워졌으면 요청한 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('birth-time', filledForm)).toBe('birth-time');
  });

  it('앞 단계가 비어 있으면 처음 비어 있는 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('birth-time', INITIAL_ONBOARDING_FORM)).toBe('situation');
    expect(resolveAccessibleStep('birth-time', { ...filledForm, birthDate: '2001.02.30' })).toBe(
      'birth-date',
    );
  });

  it('약관에 동의하지 않았으면 계정 대신 약관을 돌려준다', () => {
    expect(resolveAccessibleStep('account', filledForm)).toBe('terms');
  });
});
