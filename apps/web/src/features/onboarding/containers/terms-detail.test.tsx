import { fireEvent, render, screen } from '@testing-library/react';

import { TermsDetail } from '@/features/onboarding/containers/terms-detail';
import { clearFlowDraft, readFlowDraft } from '@/shared/stores/flow-draft';

const replace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace, back: vi.fn() }),
}));

describe('TermsDetail', () => {
  beforeEach(() => {
    clearFlowDraft();
    replace.mockClear();
  });

  it('동의하기를 누르면 해당 항목만 체크하고 약관 동의 시트로 간다', () => {
    render(
      <TermsDetail agreementId="service" title="이용약관">
        본문
      </TermsDetail>,
    );

    fireEvent.click(screen.getByRole('button', { name: '동의하기' }));

    expect(readFlowDraft().onboarding?.agreements).toEqual({
      privacy: false,
      service: true,
      age: false,
      marketing: false,
    });
    expect(replace).toHaveBeenCalledWith('/onboarding?step=birth-time&sheet=terms');
  });
});
