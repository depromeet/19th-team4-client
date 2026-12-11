'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';

import { IconButton } from '@/shared/components/ui/icon-button';

type BackButtonProps = {
  /** 돌아갈 기록이 없을 때 갈 곳 */
  fallback: Route;
  /** 닫기 모양으로 쓸 때 (동작은 같다) */
  icon?: 'back' | 'close';
  label?: string;
};

/** 바로 앞 화면으로 돌아간다. 처음 들어온 화면이면 fallback 으로 바꾼다. */
export function BackButton({ fallback, icon = 'back', label = '뒤로 가기' }: BackButtonProps) {
  const router = useRouter();
  return (
    <IconButton
      icon={icon}
      aria-label={label}
      onClick={() => {
        // Navigation API는 같은 출처의 기록만 센다. 미지원 브라우저는 길이로 추정한다.
        if (window.navigation?.canGoBack ?? window.history.length > 1) router.back();
        else router.replace(fallback);
      }}
    />
  );
}
