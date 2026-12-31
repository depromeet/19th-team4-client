import type { CardKey } from './cards';
import { CARD_INDEX } from './cards';
import { STONE_KEYS, type StoneKey, StoneWorld } from './stone-world';

const RATIOS: Record<StoneKey, number> = {
  mine: 0.858,
  pastYear: 0.72,
  targetStem: 0.675,
  targetBranch: 0.81,
  needed: 0.687,
  neededNext: 0.716,
};

const visibleStones = (world: StoneWorld, card: CardKey) =>
  STONE_KEYS.filter((key) => world.frame(key, CARD_INDEX[card]).visible);

describe('StoneWorld', () => {
  it('내 돌은 늘 있고, 다른 돌은 정해진 화면에서만 머문다', () => {
    const world = new StoneWorld(RATIOS, false);
    const at = (card: CardKey) => {
      world.enter(card);
      world.advance(6);
      return visibleStones(world, card);
    };
    expect(at('overview')).toEqual(['mine']);
    expect(at('pastEnergy')).toEqual(['pastYear', 'mine']);
    expect(at('keyword')).toEqual(['mine']);
    expect(at('targetEnergy')).toEqual(['targetStem', 'targetBranch', 'mine']);
    expect(at('impression')).toEqual(['targetStem', 'targetBranch', 'mine']);
    expect(at('neededEnergy')).toEqual(['mine', 'needed']);
    // 개운법이 정해져야 돌이 하나 더 얹힌다.
    expect(at('remedy')).toEqual(['mine', 'needed']);
    world.pickRemedy();
    world.advance(3);
    expect(visibleStones(world, 'remedy')).toEqual(['mine', 'needed', 'neededNext']);
    expect(at('wish')).toEqual(['mine', 'needed', 'neededNext']);
    expect(at('overview')).toEqual(['mine']);
  });

  it('Figma 자리에 멈춘다', () => {
    const world = new StoneWorld(RATIOS, false);
    world.enter('targetEnergy');
    world.advance(8);
    const position = CARD_INDEX.targetEnergy;
    // 돌 밑면 가운데 좌표 (11-6)
    expect(world.frame('mine', position)).toMatchObject({ y: 786, width: 128 });
    expect(world.frame('targetStem', position).x).toBeCloseTo(89, 0);
    expect(world.frame('targetBranch', position).x).toBeCloseTo(315, 0);
    expect(world.frame('targetStem', position).rotation).toBeCloseTo(0, 0);
  });

  it('떨어지는 중에 화면을 넘겨도 바닥을 뚫지 않고 위로 떠난다', () => {
    const world = new StoneWorld(RATIOS, false);
    world.enter('neededEnergy');
    world.advance(1.3);
    world.enter('impression');
    const floor = world.frame('mine', CARD_INDEX.impression).y;
    for (let t = 0; t < 3; t += 0.1) {
      world.advance(0.1);
      const { visible, y } = world.frame('needed', CARD_INDEX.impression);
      if (visible) expect(y).toBeLessThan(floor);
    }
    expect(world.frame('needed', CARD_INDEX.impression).visible).toBe(false);
  });

  it('동작 줄이기에서는 바로 제자리에 놓인다', () => {
    const world = new StoneWorld(RATIOS, true);
    world.enter('remedy');
    world.advance(0.01);
    expect(visibleStones(world, 'remedy')).toEqual(['mine', 'needed', 'neededNext']);
  });
});
