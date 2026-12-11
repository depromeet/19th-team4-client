import { describe, expect, it } from 'vitest';

import { toElementCounts } from './element-counts';

describe('toElementCounts', () => {
  it('서버가 빠뜨린 기운은 0 으로 채운다', () => {
    expect(toElementCounts({ WOOD: 1, EARTH: 2 })).toEqual({
      WOOD: 1,
      FIRE: 0,
      EARTH: 2,
      METAL: 0,
      WATER: 0,
    });
  });
});
