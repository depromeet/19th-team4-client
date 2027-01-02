'use client';

import { ButtonLink } from '@/shared/components/ui/button';
import { Toast } from '@/shared/components/ui/toast';
import { useToast } from '@/shared/hooks/use-toast';

import { OFFLINE_MESSAGE } from '../constants';

/** 정보 입력을 시작하는 버튼. 인터넷이 끊겼으면 넘어가지 않고 알린다 */
export function LandingStart() {
  const { toast, showToast } = useToast();
  return (
    <div className="relative">
      {toast && (
        <div className="absolute inset-x-0 bottom-full mb-4">
          <Toast variant={toast.variant}>{toast.message}</Toast>
        </div>
      )}
      <ButtonLink
        href="/onboarding"
        onNavigate={(event) => {
          if (navigator.onLine) return;
          event.preventDefault();
          showToast(OFFLINE_MESSAGE, 'offline');
        }}
      >
        처음 왔어요
      </ButtonLink>
    </div>
  );
}
