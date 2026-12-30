import { useToast } from '@/shared/hooks/use-toast';

/** 서비스 주소를 공유한다. 기기 공유를 쓸 수 없으면 링크를 복사한다. */
export function useShareLink() {
  const { toast, showToast } = useToast();
  const share = async () => {
    // 결과 주소는 이 기기에서만 열리므로 서비스 주소를 보낸다.
    const url = location.origin;
    if (navigator.share) {
      try {
        return await navigator.share({ title: '모운 사주 풀이', url });
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('링크를 복사했어요', 'default');
    } catch {
      showToast('공유할 수 없어요. 다시 시도해주세요', 'error');
    }
  };
  return { toast, share };
}
