import { useToast } from '@/shared/hooks/use-toast';

type ShareContent = { title?: string } & ({ url: string } | { text: string });

/** 기기 공유 시트를 연다. 쓸 수 없으면 내용을 복사하고 결과를 토스트로 알린다. */
export function useShare(copiedMessage: string) {
  const { toast, showToast } = useToast();
  const share = async (content: ShareContent) => {
    if (navigator.share) {
      try {
        return await navigator.share(content);
      } catch (error) {
        // 공유 시트를 그냥 닫은 경우는 실패가 아니다.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText('url' in content ? content.url : content.text);
      showToast(copiedMessage, 'default');
    } catch {
      showToast('공유하지 못했어요. 다시 시도해주세요', 'error');
    }
  };
  return { toast, share };
}
