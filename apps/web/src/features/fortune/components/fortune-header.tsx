import { BackButton } from '@/shared/components/back-button';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { IconButton } from '@/shared/components/ui/icon-button';

type FortuneHeaderProps = {
  /** 없으면 공유 버튼을 비활성으로 보여준다 (로딩·실패 상태) */
  onShare?: () => void;
};

/** 운세 상세의 모든 상태(정상·로딩·실패)가 같이 쓰는 상단 바 */
export function FortuneHeader({ onShare }: FortuneHeaderProps) {
  return (
    <ScreenHeader
      left={<BackButton fallback="/home" />}
      right={
        <IconButton icon="share" aria-label="공유하기" onClick={onShare} disabled={!onShare} />
      }
    />
  );
}
