'use client';

import { useGetHome } from '@moun/api/server';
import { AnimatePresence, domMax, LazyMotion, useReducedMotion } from 'motion/react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useState } from 'react';

import { MilestoneScene } from '@/features/milestone/components/milestone-scene';
import type { ShareChannel } from '@/features/milestone/components/share-channels';
import { ShareEdit } from '@/features/milestone/components/share-edit';
import { ShareSheet } from '@/features/milestone/components/share-sheet';
import { useShareImage } from '@/features/milestone/hooks/use-share-image';
import { useShareTransition } from '@/features/milestone/hooks/use-share-transition';
import { isMilestoneSeen, markMilestoneSeen } from '@/features/milestone/utils/milestone-storage';
import { crossedMilestone, findMilestone } from '@/features/milestone/utils/milestones';
import { DEFAULT_EDITS, SHARE_KINDS } from '@/features/milestone/utils/share-layout';
import { Toast } from '@/shared/components/ui/toast';
import { stoneHeightMm, towerHeightMm } from '@/shared/utils/tower-height';

/** 홈 돌탑에 돌이 안착하는 움직임(약 0.8초) 뒤에 띄운다. */
export const MILESTONE_DELAY_MS = 900;

/** 쌓은 높이가 단계에 처음 닿으면 홈 위에 마일스톤 달성 화면을 띄운다. */
export function MilestoneContainer() {
  const stacked = useSearchParams().get('stacked') === '1';
  const reducedMotion = useReducedMotion();
  const home = useGetHome({ query: { retry: false } }).data?.data;
  const [shownCm, setShownCm] = useState<number | null>(null);

  // 쌓은 직후 단계를 처음 넘었을 때만 띄우고, 띄우면 바로 본 것으로 기록한다.
  useEffect(() => {
    const top = home?.stackedStones.at(-1);
    if (!home || !stacked || !top) return;
    const after = towerHeightMm(home.stackedStones);
    const milestone = crossedMilestone(after - stoneHeightMm(top), after);
    if (!milestone || isMilestoneSeen(home.wish.id, milestone.cm)) return;
    const timer = setTimeout(
      () => {
        markMilestoneSeen(home.wish.id, milestone.cm);
        setShownCm(milestone.cm);
      },
      reducedMotion ? 0 : MILESTONE_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [home, stacked, reducedMotion]);

  const share = useShareTransition(Boolean(reducedMotion));
  const sharing = share.state !== 'closed';
  const [edits, setEdits] = useState(DEFAULT_EDITS);
  const [editing, setEditing] = useState(false);
  const sceneShare = sharing
    ? { progress: share.progress, target: share.target, settled: share.state === 'open', edits }
    : undefined;

  const milestone = shownCm === null ? undefined : findMilestone(shownCm);
  // 이 화면에서 연 공유 카드는 실제 합이 아니라 단계 기준값을 보여준다.
  const content = {
    dayCount: home?.wish.dayCount ?? 0,
    height: milestone?.label ?? '',
    wish: edits.showWish ? (home?.wish.content ?? null) : null,
    stones: home?.stackedStones ?? [],
    background: edits.background,
  };
  const image = useShareImage(content);
  const kind = SHARE_KINDS[share.index]!;
  const [pending, setPending] = useState<ShareChannel | null>(null);
  const prepare = useEffectEvent(() => image.prepare(kind));
  const opened = share.state === 'open';
  useEffect(() => {
    if (opened) prepare();
  }, [opened, kind, edits]);

  // 웹에서는 채널 앱을 바로 열 수 없어, 저장 말고는 모두 기기 공유 시트로 보낸다.
  const onChannel = async (channel: ShareChannel) => {
    setPending(channel);
    await (channel === 'save' ? image.save(kind) : image.share(kind));
    setPending(null);
  };

  if (!home || !milestone) return null;
  return (
    <MilestoneScene
      dayCount={home.wish.dayCount}
      milestone={milestone}
      wish={home.wish.content}
      stones={home.stackedStones}
      play={!reducedMotion}
      onClose={() => setShownCm(null)}
      onShare={share.open}
      share={sceneShare}
    >
      {sharing && (
        // 시트를 끌어내리는 drag 기능을 같이 불러온다.
        <LazyMotion features={domMax}>
          <ShareSheet
            {...content}
            progress={share.progress}
            index={share.index}
            onIndexChange={share.setIndex}
            carouselRef={share.carouselRef}
            cardHidden={share.state !== 'open'}
            onClose={share.close}
            onChannel={onChannel}
            busy={pending}
            onEdit={() => setEditing(true)}
            paused={editing}
            toast={
              image.toast && <Toast variant={image.toast.variant}>{image.toast.message}</Toast>
            }
          />
          <AnimatePresence>
            {editing && (
              <ShareEdit
                dayCount={content.dayCount}
                height={content.height}
                wish={home.wish.content}
                stones={content.stones}
                kind={kind}
                initial={edits}
                onClose={() => setEditing(false)}
                onDone={(next) => {
                  setEdits(next);
                  setEditing(false);
                }}
              />
            )}
          </AnimatePresence>
        </LazyMotion>
      )}
    </MilestoneScene>
  );
}
