import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type * as MotionReact from 'motion/react';

import type * as ShareImage from '@/features/milestone/utils/share-image';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { towerHeightMm } from '@/shared/utils/tower-height';

import { MILESTONE_DELAY_MS, MilestoneContainer } from './milestone-container';

const search = vi.hoisted(() => ({ value: new URLSearchParams() }));
vi.mock('next/navigation', () => ({ useSearchParams: () => search.value }));

const home = vi.hoisted(() => ({ value: undefined as unknown }));
vi.mock('@moun/api/server', () => ({
  useGetHome: () => ({ data: home.value && { data: home.value } }),
}));

const imageResult = vi.hoisted(() => ({ fail: false }));
vi.mock('@/features/milestone/utils/share-image', async (importOriginal) => ({
  ...(await importOriginal<typeof ShareImage>()),
  renderShareImage: vi.fn(async () => {
    if (imageResult.fail) throw new Error('canvas');
    return new Blob(['png'], { type: 'image/png' });
  }),
}));

const motion = vi.hoisted(() => ({ reduced: true }));
vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal<typeof MotionReact>()),
  useReducedMotion: () => motion.reduced,
  // 앱처럼 기능을 늦게 불러온 상태로 둔다. (닫히는 움직임 없이 바로 사라진다)
  LazyMotion: ({ children }: { children: React.ReactNode }) => children,
}));

const stonesOf = (count: number) =>
  Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    wishId: 1,
    type: i === 0 ? 'FOUNDATION' : 'MISSION',
    status: 'STACKED',
    element: 'WOOD',
    stoneDate: '2026-12-12',
  }));

/** 돌 count 개를 쌓은 홈 */
function setHome(count: number) {
  home.value = {
    wish: { id: 1, content: '올해 안에 취뽀하기', startedOn: '2026-12-12', dayCount: 8 },
    stackedStones: stonesOf(count),
    receivedStones: [],
    stackedStoneCount: count,
  };
}

/** 20cm 를 처음 넘는 돌 개수 */
const CROSS_20CM = Array.from({ length: 20 }, (_, i) => i + 1).find(
  (count) => towerHeightMm(stonesOf(count)) >= 200,
)!;

const scene = () => screen.queryByRole('dialog', { name: /8일째/ });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  imageResult.fail = false;
  motion.reduced = true;
  localStorage.clear();
  search.value = new URLSearchParams();
  home.value = undefined;
});

it('쌓은 돌로 20cm 를 처음 넘으면 돌이 안착한 뒤 달성 화면을 띄운다', () => {
  motion.reduced = false;
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  render(<MilestoneContainer />);

  act(() => vi.advanceTimersByTime(MILESTONE_DELAY_MS - 1));
  expect(scene()).toBeNull();
  act(() => vi.advanceTimersByTime(1));

  // 돌탑을 처음부터 다시 쌓는다.
  expect(scene()).toHaveTextContent('0cm');
  expect(scene()).toHaveTextContent('텀블러 높이만큼');
  expect(scene()).toHaveTextContent('올해 안에 취뽀하기');
  expect(scene()).toHaveFocus();
});

it('동작 줄이기에서는 바로 마지막 장면을 보여주고 본 것으로 남긴다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  const { unmount } = render(<MilestoneContainer />);
  act(() => vi.advanceTimersByTime(0));
  expect(scene()).toHaveTextContent('20cm');
  expect(screen.getByRole('button', { name: '닫기' }).parentElement).toHaveStyle({ opacity: '1' });

  unmount();
  render(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();
});

it('단계를 넘지 않았거나 이미 넘은 뒤에 쌓으면 띄우지 않는다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM - 1);
  const { rerender } = render(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();

  setHome(CROSS_20CM + 1);
  rerender(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();
});

it('닫으면 홈으로 돌아가고, 같은 단계는 다시 띄우지 않는다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  const { unmount } = render(<MilestoneContainer />);
  act(() => vi.runAllTimers());

  fireEvent.click(screen.getByRole('button', { name: '닫기' }));
  expect(scene()).toBeNull();
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();

  // 같은 주소로 다시 열어도(새로고침) 이미 본 단계다.
  unmount();
  render(<MilestoneContainer />);
  act(() => vi.runAllTimers());
  expect(scene()).toBeNull();
});

it('Escape 로도 닫는다', () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  render(<MilestoneContainer />);
  act(() => vi.runAllTimers());

  fireEvent.keyDown(window, { key: 'Escape' });
  expect(scene()).toBeNull();
});

it('공유하기를 누르면 공유 시트가 열리고, 시트를 닫으면 달성 화면으로 돌아온다', async () => {
  search.value = new URLSearchParams('stacked=1');
  setHome(CROSS_20CM);
  render(<MilestoneContainer />);
  act(() => vi.advanceTimersByTime(0));

  fireEvent.click(screen.getByRole('button', { name: '공유하기' }));
  await act(() => vi.advanceTimersByTimeAsync(100));
  const sheet = screen.getByRole('dialog', { name: '간절함을 공유해볼까요?' });
  // 이 화면에서 연 카드는 실제 합이 아니라 단계 기준값이다.
  expect(sheet).toHaveTextContent('8일째');
  expect(sheet).toHaveTextContent('20cm');

  // Escape 는 시트만 닫는다.
  fireEvent.keyDown(window, { key: 'Escape' });
  await act(() => vi.advanceTimersByTimeAsync(100));
  expect(screen.queryByRole('dialog', { name: '간절함을 공유해볼까요?' })).toBeNull();
  expect(scene()).toHaveTextContent('20cm');
});

describe('공유 이미지 저장', () => {
  async function openSheet() {
    search.value = new URLSearchParams('stacked=1');
    setHome(CROSS_20CM);
    render(<MilestoneContainer />);
    act(() => vi.advanceTimersByTime(0));
    fireEvent.click(screen.getByRole('button', { name: '공유하기' }));
    await act(() => vi.advanceTimersByTimeAsync(100));
  }

  it('저장하면 고른 이미지를 내려받고 토스트로 알린 뒤 3초 뒤 사라진다', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }),
    );
    await openSheet();

    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(click).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('카드를 사진첩에 저장했어요');

    fireEvent.click(screen.getByRole('button', { name: '전체 돌탑' }));
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('status')).toHaveTextContent('긴 이미지를 사진첩에 저장했어요');

    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(screen.queryByRole('status')).toBeNull();
    // 시트는 그대로다.
    expect(screen.getByRole('dialog', { name: '간절함을 공유해볼까요?' })).toBeInTheDocument();
    click.mockRestore();
    vi.unstubAllGlobals();
  });

  it('이미지를 만들지 못하면 시트를 두고 알리며, 같은 버튼으로 다시 시도한다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    imageResult.fail = true;
    await openSheet();
    // 미리 만들기가 실패해도 조용히 넘어간다.
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('alert')).toHaveTextContent(
      '이미지를 만들지 못했어요. 다시 시도해주세요',
    );
    expect(click).not.toHaveBeenCalled();

    imageResult.fail = false;
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('status')).toHaveTextContent('카드를 사진첩에 저장했어요');
    click.mockRestore();
  });

  it('공유 이미지는 단계 기준값으로 만든다', async () => {
    const { renderShareImage } = await import('@/features/milestone/utils/share-image');
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await openSheet();
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(renderShareImage).toHaveBeenLastCalledWith(
      expect.objectContaining({
        kind: 'card',
        height: '20cm',
        dayCount: 8,
        wish: '올해 안에 취뽀하기',
      }),
    );
  });
});

describe('채널로 공유', () => {
  async function openSheet() {
    search.value = new URLSearchParams('stacked=1');
    setHome(CROSS_20CM);
    render(<MilestoneContainer />);
    act(() => vi.advanceTimersByTime(0));
    fireEvent.click(screen.getByRole('button', { name: '공유하기' }));
    await act(() => vi.advanceTimersByTimeAsync(100));
  }

  function stubShare(share: (data: ShareData) => Promise<void>) {
    const spy = vi.fn(share);
    vi.stubGlobal('navigator', Object.assign(navigator, { share: spy, canShare: () => true }));
    return spy;
  }

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
    Reflect.deleteProperty(navigator, 'canShare');
    vi.unstubAllGlobals();
  });

  it.each(['카카오톡', '인스타그램', 'X', '메시지', '더보기'])(
    '%s 를 누르면 고른 이미지를 기기 공유 시트로 보낸다',
    async (name) => {
      const share = stubShare(async () => {});
      await openSheet();
      fireEvent.click(screen.getByRole('button', { name }));
      await act(() => vi.advanceTimersByTimeAsync(0));
      expect(share).toHaveBeenCalledOnce();
      const file = share.mock.calls[0]![0].files![0]!;
      expect(file.name).toBe('moun-20cm-card.png');
      expect(file.type).toBe('image/png');
      expect(screen.queryByRole('status')).toBeNull();
      expect(screen.getByRole('dialog', { name: '간절함을 공유해볼까요?' })).toBeInTheDocument();
    },
  );

  it('시트가 열리면 지금 고른 이미지를 미리 만들어 두고, 누르면 다시 만들지 않는다', async () => {
    const { renderShareImage } = await import('@/features/milestone/utils/share-image');
    vi.mocked(renderShareImage).mockClear();
    const share = stubShare(async () => {});
    await openSheet();
    expect(renderShareImage).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: '전체 돌탑' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(renderShareImage).toHaveBeenCalledTimes(2);
    expect(renderShareImage).toHaveBeenLastCalledWith(expect.objectContaining({ kind: 'long' }));

    fireEvent.click(screen.getByRole('button', { name: '더보기' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(renderShareImage).toHaveBeenCalledTimes(2);
    expect(share.mock.calls[0]![0].files![0]!.name).toBe('moun-20cm-long.png');
  });

  it('공유하다 취소하면 아무것도 띄우지 않고 시트를 둔다', async () => {
    stubShare(async () => {
      throw new DOMException('cancel', 'AbortError');
    });
    await openSheet();
    fireEvent.click(screen.getByRole('button', { name: '카카오톡' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.queryByRole('status')).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('dialog', { name: '간절함을 공유해볼까요?' })).toBeInTheDocument();
  });

  it('파일 공유를 못 하는 브라우저에서는 저장하고 알린다', async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.stubGlobal(
      'URL',
      Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }),
    );
    await openSheet();
    fireEvent.click(screen.getByRole('button', { name: 'X' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(click).toHaveBeenCalledOnce();
    expect(screen.getByRole('status')).toHaveTextContent('바로 공유할 수 없어 카드를 저장했어요');
    click.mockRestore();
  });

  it('이미지를 만드는 사이 브라우저가 공유를 막으면 한 번 더 누르게 하고, 다시 누르면 바로 연다', async () => {
    imageResult.fail = true;
    await openSheet();
    imageResult.fail = false;
    const share = stubShare(async () => {
      throw new DOMException('activation', 'NotAllowedError');
    });
    fireEvent.click(screen.getByRole('button', { name: '메시지' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('alert')).toHaveTextContent('한 번 더 눌러 공유해주세요');

    share.mockImplementation(async () => {});
    fireEvent.click(screen.getByRole('button', { name: '메시지' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(share).toHaveBeenCalledTimes(2);
  });

  it('공유가 다른 이유로 실패하면 다시 시도하게 알린다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    stubShare(async () => {
      throw new DOMException('boom', 'DataError');
    });
    await openSheet();
    fireEvent.click(screen.getByRole('button', { name: '인스타그램' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('alert')).toHaveTextContent('공유하지 못했어요. 다시 시도해주세요');
  });
});

describe('공유 이미지 편집', () => {
  async function openSheet() {
    search.value = new URLSearchParams('stacked=1');
    setHome(CROSS_20CM);
    render(<MilestoneContainer />);
    act(() => vi.advanceTimersByTime(0));
    fireEvent.click(screen.getByRole('button', { name: '공유하기' }));
    await act(() => vi.advanceTimersByTimeAsync(100));
  }
  // 대화상자가 떠 있으면 뒤 내용은 접근성 트리에서 빠진다.
  const sheet = () =>
    screen.queryByRole('dialog', { name: '간절함을 공유해볼까요?', hidden: true });
  const editor = () => screen.queryByRole('dialog', { name: '공유 이미지 편집' });

  it('편집에서 고른 배경과 소원 숨기기는 [완료]를 눌러야 시트와 저장 이미지에 반영된다', async () => {
    const { renderShareImage } = await import('@/features/milestone/utils/share-image');
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    await openSheet();
    fireEvent.click(screen.getByRole('button', { name: '편집' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(editor()).toBeInTheDocument();
    expect(sheet()?.closest('[inert]')).not.toBeNull();

    fireEvent.click(screen.getByRole('radio', { name: '내 돌 색 배경' }));
    fireEvent.click(screen.getByRole('switch', { name: '소원 보여주기' }));
    fireEvent.click(screen.getByRole('button', { name: '완료' }));
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(editor()).toBeNull();
    // 시트 카드와 긴 이미지 모두 소원을 뺀다.
    expect(within(sheet()!).queryByText(/올해 안에\s*취뽀하기/)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(renderShareImage).toHaveBeenLastCalledWith(
      expect.objectContaining({ kind: 'card', background: 'stone', wish: null }),
    );

    // 다시 열면 반영한 값에서 시작한다.
    fireEvent.click(screen.getByRole('button', { name: '편집' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('radio', { name: '내 돌 색 배경' })).toBeChecked();
    expect(screen.getByRole('switch', { name: '소원 보여주기' })).not.toBeChecked();
  });

  it('바꾼 내용 없이 뒤로 가면 바로, 바꿨으면 묻고 그만하면 버린다', async () => {
    await openSheet();
    fireEvent.click(screen.getByRole('button', { name: '편집' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    fireEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(editor()).toBeNull();
    expect(screen.queryByRole('alertdialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '편집' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    fireEvent.click(screen.getByRole('radio', { name: '흰색 배경' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('alertdialog', { name: '편집을 그만할까요?' })).toBeInTheDocument();
    // 시트는 Escape 로 닫히지 않는다.
    expect(sheet()).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '계속 편집' }));
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(screen.getByRole('radio', { name: '흰색 배경' })).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    fireEvent.click(screen.getByRole('button', { name: '그만하기' }));
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(editor()).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: '편집' }));
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByRole('radio', { name: '기본 배경' })).toBeChecked();
  });
});
