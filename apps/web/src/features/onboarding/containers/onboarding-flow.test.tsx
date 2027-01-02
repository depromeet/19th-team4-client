import { act, fireEvent, render, screen } from '@testing-library/react';

import { INITIAL_ONBOARDING_FORM, TOAST_MESSAGES } from '@/features/onboarding/constants';
import { OnboardingFlow } from '@/features/onboarding/containers/onboarding-flow';
import type { OnboardingForm } from '@/features/onboarding/types';
import { clearFlowDraft, readFlowDraft, updateFlowDraft } from '@/shared/stores/flow-draft';

const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
let search = '';
let isLoggedIn = false;

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(search),
}));
vi.mock('@moun/api/server', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useGetOnboardingStatus: () => ({ isSuccess: isLoggedIn }),
}));

const filled: OnboardingForm = {
  ...INITIAL_ONBOARDING_FORM,
  concernCategory: 'CAREER',
  situation: 'JOB_SEEKING',
  detail: '면접이 걱정돼요',
  name: '김하늘',
  gender: 'FEMALE',
  birthDate: '2001.01.18',
  birthTime: '21:05',
};

const flow = () => <OnboardingFlow accountButtons={<button>카카오로 시작하기</button>} />;

function renderFlow(step: string, form: OnboardingForm = filled) {
  search = step;
  updateFlowDraft({ onboarding: form });
  return render(flow());
}

const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));

describe('OnboardingFlow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    isLoggedIn = false;
    clearFlowDraft();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    ['직장·취업', 'CAREER', '/onboarding?step=situation'],
    ['재물', 'WEALTH', '/onboarding?step=detail'],
  ])('%s을 고르면 글자가 모여 머문 뒤 알맞은 질문으로 넘어간다', (label, category, href) => {
    renderFlow('', INITIAL_ONBOARDING_FORM);
    click(label);
    expect(readFlowDraft().onboarding?.concernCategory).toBe(category);
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1149));
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(router.push).toHaveBeenCalledExactlyOnceWith(href);
  });

  it('날아가는 동안 다른 분야를 눌러도 처음 고른 분야로 넘어간다', () => {
    renderFlow('', INITIAL_ONBOARDING_FORM);
    click('재물');
    act(() => vi.advanceTimersByTime(500));
    click('직장·취업');
    act(() => vi.advanceTimersByTime(1000));
    expect(readFlowDraft().onboarding?.concernCategory).toBe('WEALTH');
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=detail');
  });

  it('고른 글자는 다음 화면 제목으로 날아간 뒤 실제 제목으로 바뀐다', () => {
    const view = renderFlow('', INITIAL_ONBOARDING_FORM);
    click('연애·인연');
    act(() => vi.advanceTimersByTime(1150));
    search = 'step=situation';
    view.rerender(flow());
    const title = screen.getByRole('heading', { name: '연애 상황을 알려주세요' });
    expect(title.querySelector('span')).toHaveTextContent(/^연애$/);
    expect(document.querySelector('.will-change-transform')).toHaveTextContent('연애·인연');
    act(() => vi.advanceTimersByTime(850));
    expect(document.querySelector('.will-change-transform')).toBeNull();
    expect(title.querySelector('span')).toBeNull();
  });

  it('날아가는 사이 인터넷이 끊기면 글자를 되돌리고 알린다', () => {
    renderFlow('', INITIAL_ONBOARDING_FORM);
    click('재물');
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    act(() => vi.advanceTimersByTime(1150));
    expect(screen.getByRole('status')).toHaveTextContent(TOAST_MESSAGES.offline);
    expect(document.querySelector('.will-change-transform')).toBeNull();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('상황은 선택을 잠깐 보여준 뒤 넘어간다', () => {
    renderFlow('step=situation');
    click('구직 중이에요');
    act(() => vi.advanceTimersByTime(380));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=detail');
  });

  it('고민 분야를 바꾸면 이전 분야의 상황과 고민을 지운다', () => {
    renderFlow('');
    click('연애·인연');
    expect(readFlowDraft().onboarding).toMatchObject({ situation: null, detail: '' });
  });

  it('고민 칸은 Enter 로 넘어가고, 줄바꿈과 한글 조합 중의 Enter 는 넘어가지 않는다', () => {
    renderFlow('step=detail');
    const field = screen.getByRole('textbox', { name: '고민' });
    fireEvent.keyDown(field, { key: 'Enter', shiftKey: true });
    fireEvent.keyDown(field, { key: 'Enter', isComposing: true });
    // 사파리는 조합을 끝낸 Enter 를 keyCode 229 로만 알린다.
    fireEvent.keyDown(field, { key: 'Enter', keyCode: 229 });
    expect(router.push).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: 'Enter' });
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=name');
    expect(readFlowDraft().onboarding?.detail).toBe('면접이 걱정돼요');
  });

  it('건너뛰면 쓰던 고민을 비우고 이름으로 간다', () => {
    renderFlow('step=detail');
    click('건너뛰기');
    expect(readFlowDraft().onboarding?.detail).toBe('');
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=name');
  });

  it('생년월일은 입력칸을 누르면 다음 버튼이 나오고, 8자리를 채워야 켜진다', () => {
    renderFlow('step=birth-date', { ...filled, birthDate: '' });
    expect(screen.queryByRole('button', { name: '다음' })).not.toBeInTheDocument();
    const field = screen.getByRole('textbox', { name: '생년월일' });
    fireEvent.focus(field);
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
    fireEvent.change(field, { target: { value: '20010118' } });
    expect(field).toHaveValue('2001.01.18');
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
  });

  it('생년월일과 시간은 기기의 숫자 키보드로 쓴다', () => {
    const view = renderFlow('step=birth-date');
    expect(screen.getByRole('textbox', { name: '생년월일' })).toHaveAttribute(
      'inputmode',
      'numeric',
    );
    view.unmount();
    renderFlow('step=birth-time');
    expect(screen.getByRole('textbox', { name: '태어난 시간' })).toHaveAttribute(
      'inputmode',
      'numeric',
    );
  });

  it.each([
    ['가운데 숫자를 지우면', '200.01.18', 3, '2000.11.8', 3],
    ['가운데에 숫자를 쓰면', '20091.01.18', 4, '2009.10.11', 4],
    ['점을 지우면', '200101.18', 4, '2001.01.18', 4],
    ['끝에 이어 쓰면', '20010', 5, '2001.0', 6],
  ])('%s 커서가 쓰던 자리에 남는다', (_, typed, at, value, caret) => {
    renderFlow('step=birth-date', {
      ...filled,
      birthDate: typed === '20010' ? '2001' : '2001.01.18',
    });
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: '생년월일' });
    fireEvent.input(field, { target: { value: typed, selectionStart: at, selectionEnd: at } });
    expect(field).toHaveValue(value);
    expect(field.selectionStart).toBe(caret);
    expect(readFlowDraft().onboarding?.birthDate).toBe(value);
  });

  it('시간을 모르면 입력칸을 잠그고 잠시 뒤 약관 시트로 넘어간다', () => {
    vi.useFakeTimers();
    renderFlow('step=birth-time', { ...filled, birthTime: '' });
    click('태어난 시간 모름');
    expect(readFlowDraft().onboarding?.birthTime).toBeNull();
    expect(screen.getByRole('textbox', { name: '태어난 시간' })).toBeDisabled();
    expect(router.push).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(380));
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/onboarding?step=birth-time&sheet=terms');
  });

  it('동의했고 로그인 전이면 분석할 값을 남기고 계정 시트를 연다', () => {
    renderFlow('step=birth-time', { ...filled, agreed: true });
    click('다음');
    expect(router.push).toHaveBeenCalledExactlyOnceWith(
      '/onboarding?step=birth-time&sheet=account',
    );
    expect(readFlowDraft()).toMatchObject({
      profile: { name: '김하늘', birthDate: '2001-01-18' },
      concernCategory: 'CAREER',
    });
  });

  it('동의와 로그인을 마쳤으면 시트 없이 바로 분석한다', () => {
    isLoggedIn = true;
    renderFlow('step=birth-time', { ...filled, agreed: true });
    click('다음');
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/saju/analyzing');
  });

  it('주소로 바로 열린 시트를 닫으면 태어난 시간 화면으로 간다', () => {
    renderFlow('step=birth-time&sheet=terms');
    click('닫기');
    expect(router.replace).toHaveBeenCalledExactlyOnceWith('/onboarding?step=birth-time');
  });

  it('인터넷이 끊기면 알리고 넘어가지 않는다', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    renderFlow('');
    click('재물');
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole('status')).toHaveTextContent(TOAST_MESSAGES.offline);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('앞 질문이 비어 있으면 처음 비어 있는 질문으로 돌려보낸다', () => {
    renderFlow('step=birth-time', INITIAL_ONBOARDING_FORM);
    expect(router.replace).toHaveBeenCalledWith('/onboarding');
  });
});
