'use client';

import { useGetTodayFortune } from '@moun/api/server';

import { IconButton } from '@/shared/components/ui/icon-button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';
import { formatFortuneDate } from '@/shared/utils/format-fortune-date';

/** 운세 상세 상단 공유 버튼 (Figma `32`). 공유 시트가 없는 환경에서는 클립보드에 복사한다 */
export function TodayFortuneShareButton() {
  const { data: fortune } = useGetTodayFortune({ query: { select: (response) => response.data } });
  const { toast, showToast } = useToast();

  if (!fortune) return null;

  const share = async () => {
    const text = [
      `${formatFortuneDate(fortune.fortuneDate)} 오늘의 운세`,
      fortune.headline?.trim() || fortune.adviceTitle,
      fortune.adviceBody,
    ].join('\n');

    try {
      if (navigator.share) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        showToast('운세를 복사했어요', 'default');
      }
    } catch (error) {
      // 공유 시트를 그냥 닫은 경우는 실패가 아니다
      if (error instanceof Error && error.name === 'AbortError') return;
      showToast('공유하지 못했어요. 다시 시도해주세요', 'error');
    }
  };

  return (
    <>
      <IconButton icon="share" aria-label="오늘의 운세 공유" onClick={() => void share()} />
      {toast && (
        <div className="fixed inset-x-4 bottom-24 z-10 mx-auto max-w-112">
          <Toast variant={toast.variant}>{toast.message}</Toast>
        </div>
      )}
    </>
  );
}
