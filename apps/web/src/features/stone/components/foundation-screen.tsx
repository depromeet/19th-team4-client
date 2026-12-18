import * as m from 'motion/react-m';

import { Button } from '@/shared/components/ui/button';
import { Stone } from '@/shared/components/ui/stone';
import { ELEMENT_HANJA, ELEMENT_NAME, ELEMENT_ORDER } from '@/shared/utils/element';
import { riseIn } from '@/shared/utils/motion';

type Props = {
  previewName?: string;
  element?: string;
  stackError: boolean;
  stackingPending: boolean;
  onPlace: () => void;
};

export function FoundationScreen({
  previewName,
  element,
  stackError,
  stackingPending,
  onPlace,
}: Props) {
  const knownElement = ELEMENT_ORDER.find((value) => value === element);
  const elementLabel = knownElement
    ? `${ELEMENT_HANJA[knownElement]} · ${knownElement === 'WOOD' ? '새싹' : ELEMENT_NAME[knownElement]}의 기운`
    : '주춧돌에 기운을 담았어요';
  return (
    <main className="relative isolate flex h-[calc(100dvh-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-0 flex-none flex-col">
      <div className="pt-20 text-center">
        <h1 className="text-display">소원이 돌에 새겨졌어요</h1>
        <p className="mt-2 text-[15px] text-label-alternative">
          {previewName ? `${previewName}님만의` : '나만의'} 첫 번째 돌, 주춧돌이에요
        </p>
      </div>
      <div className="relative mt-24 flex h-40 items-center justify-center">
        {/* Figma glow와 haze: 블루 글로우 */}
        <span
          aria-hidden
          className="absolute h-50 w-75 translate-y-1 rounded-full bg-accent-glow/35 blur-[30px]"
        />
        <span
          aria-hidden
          className="absolute h-[98px] w-[226px] -translate-y-[15px] rounded-full bg-accent-glow/35 blur-[25px]"
        />
        <m.div {...riseIn(0, { distance: -16 })}>
          <Stone type="foundation" className="w-55" />
        </m.div>
      </div>
      <div className="mt-12 text-center">
        <p className="text-body-sm text-label-alternative">주춧돌 속성</p>
        <p className="mt-2 text-headline">{elementLabel}</p>
        <p className="mt-3 text-body-lg text-label-alternative">
          {previewName ? `${previewName}님에게` : '나에게'} 필요한 기운을 담았어요
        </p>
      </div>
      {stackError && (
        <p role="alert" className="text-center">
          주춧돌을 놓지 못했어요. 다시 시도해주세요.
        </p>
      )}
      <m.div {...riseIn(1)} className="mt-auto mb-8">
        <Button loading={stackingPending} onClick={() => void onPlace()}>
          주춧돌 놓으러 가기
        </Button>
      </m.div>
    </main>
  );
}
