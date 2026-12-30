import type { ReactNode, RefObject } from 'react';

import type { ResultView } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';
import styles from '../result.module.css';

type WishCardProps = {
  view: ResultView['wish'];
  /** 화면을 따라온 돌들이 탑으로 서는 자리 */
  towerRef: RefObject<HTMLDivElement | null>;
  action: ReactNode;
};

/** 11-14 소원 */
export function WishCard({ view, towerRef, action }: WishCardProps) {
  return (
    <>
      <div ref={towerRef} aria-hidden className={styles.tower} />
      <CardTitle>{view.title}</CardTitle>
      <CardLines lines={view.lines} className="mt-(--block-gap)" />
      <div className="absolute inset-x-4 bottom-(--cta-bottom)">{action}</div>
    </>
  );
}
