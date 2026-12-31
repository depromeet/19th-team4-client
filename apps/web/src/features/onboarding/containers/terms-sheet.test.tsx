import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { saveAgreements } from '@/features/onboarding/api';
import { TermsSheet } from '@/features/onboarding/containers/terms-sheet';
import { TOAST_MESSAGES } from '@/features/onboarding/constants';
import { clearFlowDraft, readFlowDraft } from '@/shared/stores/flow-draft';

const onAgreed = vi.fn();

vi.mock('@/features/onboarding/api', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  saveAgreements: vi.fn(),
}));

function renderTerms() {
  return render(<TermsSheet open onClose={() => {}} onAgreed={onAgreed} />);
}

function agreeAll() {
  fireEvent.click(screen.getByLabelText('전체 이용약관에 동의합니다.'));
}

function getCheckedStates() {
  return screen.getAllByRole('checkbox').map((checkbox) => (checkbox as HTMLInputElement).checked);
}

function setOnline(isOnline: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(isOnline);
}

describe('TermsSheet', () => {
  beforeEach(() => {
    clearFlowDraft();
    onAgreed.mockClear();
    vi.mocked(saveAgreements).mockReset().mockResolvedValue(undefined);
    setOnline(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('필수 약관에 모두 동의해야 동의하기 버튼이 켜지고, 저장한 뒤 넘어간다', async () => {
    renderTerms();
    const agreeButton = screen.getByRole('button', { name: '동의하기' });
    expect(agreeButton).toBeDisabled();

    fireEvent.click(screen.getByLabelText('(필수) 개인정보 수집·이용에 동의합니다.'));
    fireEvent.click(screen.getByLabelText('(필수) 이용약관에 동의합니다.'));
    expect(agreeButton).toBeDisabled();

    fireEvent.click(screen.getByLabelText('(필수) 만 14세 이상입니다.'));
    expect(agreeButton).toBeEnabled();
    // 선택 약관만 빠진 상태라 전체 동의는 꺼져 있다
    expect(screen.getByLabelText('전체 이용약관에 동의합니다.')).not.toBeChecked();

    fireEvent.click(agreeButton);
    await waitFor(() => expect(onAgreed).toHaveBeenCalledOnce());
    expect(readFlowDraft().onboarding?.agreed).toBe(true);
    expect(saveAgreements).toHaveBeenCalledWith({
      privacy: true,
      service: true,
      age: true,
      marketing: false,
    });
  });

  it('새로고침해도 동의한 항목을 그대로 보여준다', () => {
    const { unmount } = renderTerms();
    agreeAll();
    unmount();

    renderTerms();
    expect(getCheckedStates().every(Boolean)).toBe(true);
    expect(JSON.parse(sessionStorage.getItem('flow-draft') ?? '{}')).toMatchObject({
      onboarding: { agreements: { privacy: true, service: true, age: true, marketing: true } },
    });
  });

  it('전체 동의는 모든 항목을 한 번에 켜고 끈다', () => {
    renderTerms();

    agreeAll();
    expect(getCheckedStates().every(Boolean)).toBe(true);

    agreeAll();
    expect(getCheckedStates().some(Boolean)).toBe(false);
    expect(screen.getByRole('button', { name: '동의하기' })).toBeDisabled();
  });

  it('저장에 실패하면 Toast 를 띄우고 체크 상태를 유지한다', async () => {
    vi.mocked(saveAgreements).mockRejectedValue(new Error('fail'));
    renderTerms();
    agreeAll();

    fireEvent.click(screen.getByRole('button', { name: '동의하기' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(TOAST_MESSAGES.agreementSaveFailed);
    expect(onAgreed).not.toHaveBeenCalled();
    expect(getCheckedStates().every(Boolean)).toBe(true);
  });

  it('오프라인이면 Toast 를 띄우고 저장을 시도하지 않는다', () => {
    setOnline(false);
    renderTerms();
    agreeAll();

    fireEvent.click(screen.getByRole('button', { name: '동의하기' }));

    expect(screen.getByRole('status')).toHaveTextContent(TOAST_MESSAGES.offline);
    expect(saveAgreements).not.toHaveBeenCalled();
    expect(onAgreed).not.toHaveBeenCalled();
  });
});
