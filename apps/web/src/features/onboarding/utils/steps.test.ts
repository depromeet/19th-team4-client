import { INITIAL_ONBOARDING_FORM, NAME_MAX_LENGTH } from '@/features/onboarding/constants';
import type { OnboardingForm } from '@/features/onboarding/types';
import {
  getNextStep,
  hasAgreedRequiredTerms,
  isStepComplete,
  parseOnboardingStep,
  resolveAccessibleStep,
  resolveSheet,
} from '@/features/onboarding/utils/steps';

const filledForm: OnboardingForm = {
  ...INITIAL_ONBOARDING_FORM,
  concernCategory: 'CAREER',
  situation: 'JOB_SEEKING',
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

  it('상황은 고른 분야의 선택지여야 하고, 묻지 않는 분야는 그냥 통과한다', () => {
    expect(isStepComplete('category', INITIAL_ONBOARDING_FORM)).toBe(false);
    expect(isStepComplete('situation', filledForm)).toBe(true);
    expect(isStepComplete('situation', { ...filledForm, concernCategory: 'LOVE' })).toBe(false);
    expect(
      isStepComplete('situation', { ...filledForm, concernCategory: 'HEALTH', situation: null }),
    ).toBe(true);
  });
});

describe('parseOnboardingStep', () => {
  it('알 수 없는 값이면 첫 단계로 본다', () => {
    expect(parseOnboardingStep('birth-time')).toBe('birth-time');
    expect(parseOnboardingStep('unknown')).toBe('category');
    expect(parseOnboardingStep(null)).toBe('category');
  });
});

describe('getNextStep', () => {
  it('연애·인연과 직장·취업만 상황을 묻는다', () => {
    const next = (concernCategory: OnboardingForm['concernCategory']) =>
      getNextStep('category', { ...filledForm, concernCategory });
    expect(next('LOVE')).toBe('situation');
    expect(next('CAREER')).toBe('situation');
    expect(next('WEALTH')).toBe('detail');
    expect(getNextStep('birth-time', filledForm)).toBeUndefined();
  });
});

describe('resolveAccessibleStep', () => {
  it('앞 단계가 모두 채워졌으면 요청한 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('birth-time', filledForm)).toBe('birth-time');
  });

  it('앞 단계가 비어 있으면 처음 비어 있는 단계를 돌려준다', () => {
    expect(resolveAccessibleStep('birth-time', INITIAL_ONBOARDING_FORM)).toBe('category');
    expect(resolveAccessibleStep('birth-time', { ...filledForm, birthDate: '2001.02.30' })).toBe(
      'birth-date',
    );
  });

  it('상황을 묻지 않는 분야로 상황 단계에 들어오면 고민 입력으로 보낸다', () => {
    const form = { ...filledForm, concernCategory: 'HEALTH' as const, situation: null };
    expect(resolveAccessibleStep('situation', form)).toBe('detail');
  });
});

describe('resolveSheet', () => {
  it('마지막 단계까지 채워야 열리고, 동의 전에는 약관 시트가 먼저다', () => {
    expect(resolveSheet('terms', 'birth-date', filledForm)).toBeNull();
    expect(resolveSheet('terms', 'birth-time', { ...filledForm, birthTime: '' })).toBeNull();
    expect(resolveSheet('unknown', 'birth-time', filledForm)).toBeNull();
    expect(resolveSheet('account', 'birth-time', filledForm)).toBe('terms');
    expect(resolveSheet('account', 'birth-time', { ...filledForm, agreed: true })).toBe('account');
  });
});
