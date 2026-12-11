import { CheckIcon } from '@/features/onboarding/components/ui/check-icon';
import { cn } from '@/shared/utils/cn';

type AgreeRowProps = {
  type: 'all' | 'item';
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** 넘기면 오른쪽에 약관 상세(>) 버튼을 보여준다 */
  onDetailClick?: () => void;
};

/**
 * 약관 동의 줄 (Figma `Agree Row`).
 * all: 60px 카드형 전체 동의 / item: 48px 개별 항목 (체크 여부에 따라 글자 진하기가 바뀐다).
 * 실제 체크박스는 화면에서 숨기고 원형 체크 아이콘으로 상태를 보여준다.
 */
export function AgreeRow({ type, label, checked, onCheckedChange, onDetailClick }: AgreeRowProps) {
  const isAll = type === 'all';

  return (
    <div
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl',
        isAll ? 'h-15 bg-surface-card px-5' : 'h-12 px-1',
      )}
    >
      <label className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="flex rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-label-strong">
          <CheckIcon checked={checked} />
        </span>
        <span
          className={cn(
            'min-w-0 flex-1',
            isAll
              ? 'text-body-lg font-medium text-label-strong'
              : cn(
                  'text-body-md font-normal transition-colors',
                  checked ? 'text-label-normal' : 'text-label-alternative',
                ),
          )}
        >
          {label}
        </span>
      </label>
      {onDetailClick && (
        <button
          type="button"
          aria-label={`${label.replace(/^\(.+?\)\s*/, '')} 상세 보기`}
          onClick={onDetailClick}
          className="-m-2 flex size-9 shrink-0 items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG 아이콘 */}
          <img
            src="/images/onboarding/chevron-right.svg"
            alt=""
            aria-hidden
            width={20}
            height={20}
          />
        </button>
      )}
    </div>
  );
}
