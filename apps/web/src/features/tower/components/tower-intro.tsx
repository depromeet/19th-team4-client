import * as m from 'motion/react-m';

import { Stone } from '@/shared/components/ui/stone';
import { Sparkles } from '@/shared/components/ui/sparkles';
import { WishGemTransition } from '@/shared/components/wish-transition';
import { riseIn } from '@/shared/utils/motion';

/** 날아온 원석이 내려앉은 뒤(약 0.5초) 떠오른다. */
const INTRO_RISE = { delay: 0.52, step: 0.07, distance: 22, duration: 0.54 };

/** 08 돌탑 소개 본문 (정적 셸) */
export function TowerIntro() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative mt-14 flex h-70 w-[calc(100%+3rem)] items-center justify-center">
        <Sparkles motion="entrance" />
        <WishGemTransition>
          {/* 두 번만 숨 쉬고 멈춘다. */}
          <m.div
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 2, ease: 'easeInOut', repeat: 1 }}
          >
            <Stone type="gem" className="w-57" />
          </m.div>
        </WishGemTransition>
      </div>
      <m.h1 {...riseIn(0, INTRO_RISE)} className="text-center text-display whitespace-pre-line">
        {'이제 소원을 담을\n돌탑을 만들어볼까요?'}
      </m.h1>
      <m.p
        {...riseIn(1, INTRO_RISE)}
        className="mt-6 text-center text-body-lg whitespace-pre-line text-label-alternative"
      >
        {'매일 필요한 기운을 채우는 실천이\n하나의 돌이 되어 쌓일 거예요'}
      </m.p>
    </div>
  );
}
