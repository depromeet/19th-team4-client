'use client';

import { useGetTodayFortune } from '@moun/api/server';

import { IconButton } from '@/shared/components/ui/icon-button';
import { Toast } from '@/shared/components/ui/toast';
import { useShare } from '@/shared/hooks/use-share';
import { formatFortuneDate } from '@/shared/utils/format-fortune-date';

/** 운세 상세 상단 공유 버튼 (Figma `32`). 공유 시트가 없는 환경에서는 클립보드에 복사한다 */
export function TodayFortuneShareButton() {
  const { data: fortune } = useGetTodayFortune({ query: { select: (response) => response.data } });
  const { toast, share } = useShare('운세를 복사했어요');

  if (!fortune) return null;

  const text = [
    `${formatFortuneDate(fortune.fortuneDate)} 오늘의 운세`,
    fortune.headline?.trim() || fortune.adviceTitle,
    fortune.adviceBody,
  ].join('\n');

  return (
    <>
      <IconButton icon="share" aria-label="오늘의 운세 공유" onClick={() => void share({ text })} />
      {toast && (
        <div className="fixed inset-x-4 bottom-24 z-10 mx-auto max-w-112">
          <Toast variant={toast.variant}>{toast.message}</Toast>
        </div>
      )}
    </>
  );
}
