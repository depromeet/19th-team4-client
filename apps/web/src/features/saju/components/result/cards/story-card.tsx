import type { Line } from '../../../utils/result-view';
import { CardLines, CardTitle } from '../result-text';

/** 11-10 나를 나타내는 기운, 11-12 필요한 기운 */
export function StoryCard({
  view,
}: {
  view: { eyebrow: string; title: string; lines: readonly Line[] };
}) {
  return (
    <>
      <CardTitle eyebrow={view.eyebrow}>{view.title}</CardTitle>
      <CardLines lines={view.lines} spoken className="mt-(--block-gap)" />
    </>
  );
}
