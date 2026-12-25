import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import { OnboardingFlow } from '@/features/onboarding/containers/onboarding-flow';
import type { OnboardingForm } from '@/features/onboarding/types';
import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
let search = '';

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(search),
}));

const filled: OnboardingForm = {
  ...INITIAL_ONBOARDING_FORM,
  situation: 'JOB_SEEKING',
  name: '김하늘',
  gender: 'FEMALE',
  birthDate: '2001.01.18',
  birthTime: '21:05',
};

function renderStep(step: string, form: Partial<OnboardingForm> = {}) {
  search = step === 'situation' ? '' : `step=${step}`;
  updateFlowDraft({ onboarding: { ...filled, ...form } });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <OnboardingFlow loginActions={<p>로그인 버튼</p>} />
    </QueryClientProvider>,
  );
}

const pressEnter = (element: HTMLElement, init: object = {}) =>
  fireEvent.keyDown(element, { key: 'Enter', ...init });

describe('OnboardingFlow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    clearFlowDraft();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('상황을 누르면 선택을 0.38초 보여준 뒤 한 번만 넘어간다', () => {
    renderStep('situation', { situation: null });
    fireEvent.click(screen.getByRole('radio', { name: '이직하고 싶어요' }), { detail: 1 });

    expect(readFlowDraft().onboarding?.situation).toBe('CHANGING_JOB');
    act(() => vi.advanceTimersByTime(379));
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1000));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=concern');
  });

  it('키보드로 고르는 동안은 넘어가지 않고 Enter 를 눌러야 넘어간다', () => {
    renderStep('situation', { situation: null });
    const option = screen.getByRole('radio', { name: '학생이에요' });
    fireEvent.click(option, { detail: 0 });
    act(() => vi.advanceTimersByTime(1000));
    expect(router.push).not.toHaveBeenCalled();

    pressEnter(option);
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=concern');
  });

  it('고민은 Enter 로 넘어가고, Shift+Enter 와 한글 조합 중의 Enter 는 넘기지 않는다', () => {
    renderStep('concern', { concernDetail: '면접이 걱정이에요' });
    const textarea = screen.getByRole('textbox', { name: '고민' });
    pressEnter(textarea, { shiftKey: true });
    pressEnter(textarea, { isComposing: true });
    pressEnter(textarea, { keyCode: 229 });
    expect(router.push).not.toHaveBeenCalled();
    pressEnter(textarea);
    pressEnter(textarea);
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=name');
  });

  it('붙여 넣어 50자를 넘은 고민은 오류로 알리고 넘어가지 않는다', () => {
    renderStep('concern');
    const textarea = screen.getByRole('textbox', { name: '고민' });
    fireEvent.change(textarea, { target: { value: '가'.repeat(54) } });
    expect(screen.getByRole('alert')).toHaveTextContent('50자까지 쓸 수 있어요');
    expect(screen.getByText('54/50')).toBeInTheDocument();
    pressEnter(textarea);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('성별을 고르지 않고 Enter 를 누르면 알려준다', () => {
    renderStep('name', { gender: null });
    const input = screen.getByRole('textbox', { name: '이름' });
    pressEnter(input);
    expect(screen.getByRole('alert')).toHaveTextContent('성별을 골라주세요');
    fireEvent.click(screen.getByRole('radio', { name: '여자' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    pressEnter(input);
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=birth-date');
  });

  it('모름을 누르면 쓴 시간을 지우고 잠근 뒤 0.38초 뒤 약관으로 간다. 바로 풀면 가지 않는다', () => {
    renderStep('birth-time');
    const unknown = screen.getByRole('checkbox', { name: '시간 모름' });
    fireEvent.click(unknown);
    expect(readFlowDraft().onboarding?.birthTime).toBeNull();
    expect(screen.getByRole('textbox', { name: '태어난 시간' })).toBeDisabled();
    fireEvent.click(unknown);
    act(() => vi.advanceTimersByTime(1000));
    expect(router.push).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox', { name: '태어난 시간' })).toHaveValue('');

    fireEvent.click(unknown);
    act(() => vi.advanceTimersByTime(380));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=terms');
  });

  it('약관에 동의하면 분석에 쓸 값을 저장하고, 로그인 전이면 계정 시트로 바꾼다', async () => {
    vi.useRealTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ code: 'MISSING_ACCESS_TOKEN' }, { status: 401 })),
    );
    renderStep('terms');
    fireEvent.click(screen.getByLabelText('전체 이용약관에 동의합니다.'));
    fireEvent.click(screen.getByRole('button', { name: '동의하기' }));
    await vi.waitFor(() =>
      expect(router.replace).toHaveBeenCalledExactlyOnceWith('/onboarding?step=account'),
    );
    expect(readFlowDraft()).toMatchObject({
      concernCategory: 'CAREER',
      profile: { name: '김하늘', birthDate: '2001-01-18', birthTime: '21:05' },
    });
  });

  it('이미 로그인했으면 계정 시트 없이 바로 분석하러 간다', async () => {
    vi.useRealTimers();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json({ status: 200, data: { hasSajuProfile: false, hasActiveWish: false } }),
      ),
    );
    renderStep('terms');
    fireEvent.click(screen.getByLabelText('전체 이용약관에 동의합니다.'));
    fireEvent.click(screen.getByRole('button', { name: '동의하기' }));
    await vi.waitFor(() => expect(router.push).toHaveBeenCalledWith('/saju/analyzing'));
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('계정 시트를 닫으면 태어난 시간으로 돌아간다', () => {
    renderStep('account', {
      agreements: { privacy: true, service: true, age: true, marketing: false },
    });
    expect(screen.getByRole('dialog', { name: /계정을 선택해 주세요/ })).toHaveTextContent(
      '로그인 버튼',
    );
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(router.replace).toHaveBeenCalledWith('/onboarding?step=birth-time');
  });

  it('앞 질문이 비어 있으면 처음 비어 있는 질문으로 돌려보낸다', () => {
    renderStep('birth-time', { situation: null });
    expect(router.replace).toHaveBeenCalledWith('/onboarding');
  });
});
