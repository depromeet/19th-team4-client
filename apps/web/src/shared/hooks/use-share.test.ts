import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

import { useShare } from './use-share';

afterEach(() => vi.unstubAllGlobals());

async function shareWith(navigator: {
  share?: () => Promise<void>;
  writeText?: () => Promise<void>;
}) {
  const writeText = vi.fn(navigator.writeText ?? (() => Promise.resolve()));
  vi.stubGlobal('navigator', { share: navigator.share, clipboard: { writeText } });
  const { result } = renderHook(() => useShare('복사했어요'));
  await act(() => result.current.share({ title: '제목', url: 'https://example.com' }));
  return { toast: result.current.toast, writeText };
}

const reject = (name: string) => () => Promise.reject(new DOMException('', name));

it('공유 시트로 보내면 복사하지 않는다', async () => {
  const share = vi.fn(() => Promise.resolve());
  const { toast, writeText } = await shareWith({ share });
  expect(share).toHaveBeenCalledWith({ title: '제목', url: 'https://example.com' });
  expect(writeText).not.toHaveBeenCalled();
  expect(toast).toBeNull();
});

it('공유 시트를 닫으면 아무것도 알리지 않는다', async () => {
  const { toast, writeText } = await shareWith({ share: reject('AbortError') });
  expect(writeText).not.toHaveBeenCalled();
  expect(toast).toBeNull();
});

it.each([
  ['없으면', undefined],
  ['실패하면', reject('NotAllowedError')],
])('공유 시트가 %s 내용을 복사한다', async (_, share) => {
  const { toast, writeText } = await shareWith({ share });
  expect(writeText).toHaveBeenCalledWith('https://example.com');
  expect(toast).toEqual({ message: '복사했어요', variant: 'default' });
});

it('복사도 못 하면 실패를 알린다', async () => {
  const { toast } = await shareWith({ writeText: reject('NotAllowedError') });
  expect(toast).toEqual({ message: '공유하지 못했어요. 다시 시도해주세요', variant: 'error' });
});
