import { cn } from '@/shared/utils/cn';

import { Stone } from './stone';

/** 정보 입력 화면 위쪽의 흐린 원석과 헤이즈 (Figma `image` 사주 입력 이미지 영역 402×218) */
export function GemIllustration({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('grid aspect-[402/218] place-items-center', className)}>
      <div className="relative w-[40.3%]">
        <span className="absolute top-[1.58%] left-[2.73%] h-[96.84%] w-[94.54%] rounded-full bg-accent-glow opacity-16 blur-[18px]" />
        <Stone type="gem" className="opacity-55 brightness-[.87] grayscale" />
      </div>
    </div>
  );
}
