import { describe, expect, it } from 'vitest';

import {
  CARD,
  CARD_STONE,
  CARD_TOWER_TOP,
  cardStones,
  cardWishLines,
  longLayout,
} from './share-layout';

const stonesOf = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: i + 1, type: i ? 'MISSION' : 'FOUNDATION' }));

describe('cardStones', () => {
  it('6개 이상이면 맨 위 돌을 위쪽에 맞추고 아래로 내려가며, 나중 돌이 앞에 온다', () => {
    const placed = cardStones(stonesOf(11));
    expect(placed.at(-1)!.y).toBe(CARD_TOWER_TOP);
    expect(placed[0]!.y).toBeGreaterThan(CARD.height); // 아래는 잘린다.
    placed.slice(1).forEach((stone, n) => expect(stone.y).toBeLessThan(placed[n]!.y));
  });

  it('5개 이하면 주춧돌을 바닥에 놓아 전부 보인다', () => {
    const placed = cardStones(stonesOf(3));
    expect(placed[0]!.y + CARD_STONE).toBe(324);
    expect(placed.at(-1)!.y).toBeGreaterThan(CARD_TOWER_TOP);
    expect(placed[0]!.x).toBeCloseTo(190 - CARD_STONE / 2, 5); // 주춧돌은 가운데
  });
});

describe('longLayout', () => {
  it('높이는 돌 개수에 비례하고, 소원이 있으면 pill 만큼 내려간다', () => {
    const eleven = longLayout(stonesOf(11), true);
    const twelve = longLayout(stonesOf(12), true);
    expect(twelve.height - eleven.height).toBeCloseTo(90 * 0.45, 5);
    expect(eleven.height - longLayout(stonesOf(11), false).height).toBe(44);
    expect(eleven.stones.at(-1)!.y).toBe(76 + 80 + 60);
    expect(eleven.shadow.y).toBeCloseTo(eleven.stones[0]!.y + 90 - 6, 5);
  });
});

it('카드 소원은 마일스톤 화면과 같은 비율로 단어 단위 두 줄로 나눈다', () => {
  expect(cardWishLines('올해 안에 취뽀하기')).toEqual(['올해 안에', '취뽀하기']);
  expect(cardWishLines('올해 안에 원하는 회사에 합격하기')).toHaveLength(2);
});
