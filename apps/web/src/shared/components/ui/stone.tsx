import { cn } from '@/shared/utils/cn';
import { STONE_ASSETS } from '@/shared/utils/stone-assets';

type StoneProps = {
  type: keyof typeof STONE_ASSETS;
  className?: string;
};

/** 조약돌. 너비는 className 으로 정하고, 높이는 Figma 박스 비율을 따른다. */
export function Stone({ type, className }: StoneProps) {
  const { padding, ...image } = STONE_ASSETS[type];
  return (
    <div aria-hidden className={cn('pointer-events-none relative shrink-0 select-none', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- 알파 경계로 잘라 낸 정적 이미지 */}
      <img {...image} alt="" className="relative w-full" style={{ padding }} />
    </div>
  );
}
