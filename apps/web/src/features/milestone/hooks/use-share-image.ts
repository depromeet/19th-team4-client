'use client';

import type { StoneResponse } from '@moun/api/server';
import { useRef } from 'react';

import { renderShareImage, shareFileName } from '@/features/milestone/utils/share-image';
import type {
  ShareBackground,
  ShareContent,
  ShareKind,
} from '@/features/milestone/utils/share-layout';
import { useToast } from '@/shared/hooks/use-toast';

const SAVED_MESSAGE: Record<ShareKind, string> = {
  card: '카드를 사진첩에 저장했어요',
  long: '긴 이미지를 사진첩에 저장했어요',
};
const UNSUPPORTED_MESSAGE: Record<ShareKind, string> = {
  card: '바로 공유할 수 없어 카드를 저장했어요',
  long: '바로 공유할 수 없어 긴 이미지를 저장했어요',
};
const FAILED_MESSAGE = '이미지를 만들지 못했어요. 다시 시도해주세요';
// 이미지를 만드는 사이 누른 효과(user activation)가 끝나 브라우저가 막았을 때. 다시 누르면 바로 열린다.
const RETRY_MESSAGE = '한 번 더 눌러 공유해주세요';
const SHARE_FAILED_MESSAGE = '공유하지 못했어요. 다시 시도해주세요';

type Options = ShareContent & { stones: StoneResponse[]; background: ShareBackground };

/** 공유 이미지를 만들어 저장하거나 기기 공유 시트로 보내고, 결과를 토스트로 알린다. */
export function useShareImage(options: Options) {
  const { toast, showToast } = useToast();
  // 내용이 같으면 다시 만들지 않는다.
  const cache = useRef(new Map<string, Promise<File>>());

  const build = (kind: ShareKind) => {
    const { stones, background, dayCount, height, wish } = options;
    const key = JSON.stringify([kind, background, dayCount, height, wish, stones.map((s) => s.id)]);
    let file = cache.current.get(key);
    if (!file) {
      file = renderShareImage({ ...options, kind }).then(
        (blob) => new File([blob], shareFileName(height, kind), { type: 'image/png' }),
      );
      file.catch(() => cache.current.delete(key));
      cache.current.set(key, file);
    }
    return file;
  };

  const render = (kind: ShareKind) =>
    build(kind).catch((error: unknown) => {
      console.error(error);
      showToast(FAILED_MESSAGE, 'error');
      return null;
    });

  // 누르자마자 공유해야 브라우저가 막지 않으므로 시트가 열려 있는 동안 미리 만든다.
  const prepare = (kind: ShareKind) => {
    build(kind).catch(() => {});
  };

  // 웹에서는 사진첩 대신 내려받는다.
  const save = async (kind: ShareKind) => {
    const file = await render(kind);
    if (!file) return;
    downloadFile(file);
    showToast(SAVED_MESSAGE[kind], 'success');
  };

  // 파일 공유를 못 하면 저장으로 대신하고, 사용자가 취소하면 아무것도 띄우지 않는다.
  const share = async (kind: ShareKind) => {
    const file = await render(kind);
    if (!file) return;
    const data = { files: [file] };
    if (!navigator.canShare?.(data)) {
      downloadFile(file);
      showToast(UNSUPPORTED_MESSAGE[kind], 'success');
      return;
    }
    try {
      await navigator.share(data);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      if (error instanceof DOMException && error.name === 'NotAllowedError')
        return showToast(RETRY_MESSAGE, 'error');
      console.error(error);
      showToast(SHARE_FAILED_MESSAGE, 'error');
    }
  };

  return { toast, prepare, save, share };
}

function downloadFile(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  // 다운로드가 시작될 시간을 둔 뒤 지운다.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
