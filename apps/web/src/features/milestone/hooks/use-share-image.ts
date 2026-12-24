'use client';

import type { StoneResponse } from '@moun/api/server';
import { useState } from 'react';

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
const FAILED_MESSAGE = '이미지를 만들지 못했어요. 다시 시도해주세요';

type Options = ShareContent & { stones: StoneResponse[]; background: ShareBackground };

/** 공유 이미지를 만들어 저장하고, 결과를 토스트로 알린다. */
export function useShareImage(options: Options) {
  const { toast, showToast } = useToast();
  const [busy, setBusy] = useState(false);

  const render = async (kind: ShareKind) => {
    setBusy(true);
    try {
      const blob = await renderShareImage({ ...options, kind });
      return new File([blob], shareFileName(options.height, kind), { type: 'image/png' });
    } catch (error) {
      console.error(error);
      showToast(FAILED_MESSAGE, 'error');
      return null;
    } finally {
      setBusy(false);
    }
  };

  // 웹에서는 사진첩 대신 내려받는다.
  const save = async (kind: ShareKind) => {
    const file = await render(kind);
    if (!file) return;
    downloadFile(file);
    showToast(SAVED_MESSAGE[kind], 'success');
  };

  return { toast, busy, save };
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
