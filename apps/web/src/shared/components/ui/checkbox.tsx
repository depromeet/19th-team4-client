import type { InputHTMLAttributes } from 'react';

import { cn } from '@/shared/utils/cn';

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

/**
 * 18px 사각 체크박스 (Figma `box/off`, `box/on`).
 * 실제 input 은 투명하게 겹쳐 두어 키보드·폼 동작을 그대로 쓴다. 라벨은 <label> 로 감싸서 붙인다.
 */
export function Checkbox({ className, ...props }: CheckboxProps) {
  return (
    <span className={cn('relative inline-flex size-4.5 shrink-0', className)}>
      <input
        type="checkbox"
        className="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-[3px] border border-common-white/35 checked:border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-label-strong"
        {...props}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
      <img
        src="/images/icons/checkbox-on.svg"
        alt=""
        aria-hidden
        width={18}
        height={18}
        className="pointer-events-none invisible absolute inset-0 peer-checked:visible"
      />
    </span>
  );
}
