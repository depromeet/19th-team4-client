import { act, fireEvent, render, screen } from '@testing-library/react';

import { INITIAL_ONBOARDING_FORM } from '@/features/onboarding/constants';
import { OnboardingFlow } from '@/features/onboarding/containers/onboarding-flow';
import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
let search = '';

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(search),
}));

describe('OnboardingFlow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    search = '';
    clearFlowDraft();
    updateFlowDraft({
      onboarding: {
        ...INITIAL_ONBOARDING_FORM,
        agreements: { privacy: true, service: true, age: true, marketing: false },
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('고민을 누르면 선택을 잠깐 보여준 뒤 이름 질문으로 넘어간다', () => {
    render(<OnboardingFlow />);
    fireEvent.click(screen.getByRole('radio', { name: /재물/ }), { detail: 1 });

    expect(readFlowDraft().onboarding?.concernCategory).toBe('WEALTH');
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1000));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=name');
  });

  it('고민을 누르고 바로 다음을 눌러도 한 번만 넘어간다', () => {
    render(<OnboardingFlow />);
    fireEvent.click(screen.getByRole('radio', { name: /재물/ }), { detail: 1 });
    fireEvent.click(screen.getByRole('button', { name: '다음' }));

    act(() => vi.advanceTimersByTime(1000));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=name');
  });

  it('키보드로 고르면 스스로 넘어가지 않는다', () => {
    render(<OnboardingFlow />);
    fireEvent.click(screen.getByRole('radio', { name: /재물/ }), { detail: 0 });

    act(() => vi.advanceTimersByTime(1000));
    expect(router.push).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
  });

  it('앞 질문이 비어 있으면 처음 비어 있는 질문으로 돌려보낸다', () => {
    search = 'step=birth-time';
    render(<OnboardingFlow />);
    expect(router.replace).toHaveBeenCalledWith('/onboarding');
  });
});
