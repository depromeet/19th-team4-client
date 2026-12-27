import { describe, expect, it } from 'vitest';

import {
  camera,
  formatClimbing,
  heightLabel,
  numberPop,
  sceneFrame,
  stoneFrame,
  timeline,
} from './milestone-motion';

describe('timeline', () => {
  it.each([
    [8, 2.95],
    [19, 3.45],
    [37, 3.84],
    [182, 4.79],
  ])('돌 %i개는 %f초에 달성한다 (시안 값)', (count, hit) => {
    const line = timeline(count);
    expect(line.land).toHaveLength(count);
    expect(line.hit).toBeCloseTo(hit, 2);
    expect(line.up).toBeCloseTo(line.hit + 0.3, 5);
    expect(line.end).toBeCloseTo(line.hit + 2.5, 5);
  });

  it('돌이 닿는 시각은 늘 앞의 돌보다 늦고, 11개 이하면 빠르게 올라가는 구간이 없다', () => {
    for (const count of [1, 2, 8, 11, 12, 66, 183]) {
      const { land, fast } = timeline(count);
      land.slice(1).forEach((t, n) => expect(t).toBeGreaterThan(land[n]!));
      expect(Boolean(fast)).toBe(count > 11);
    }
  });
});

describe('camera', () => {
  const steps = [141, ...Array.from({ length: 18 }, () => 63.45)];

  it('돌이 닿기 0.12초 전부터 그 돌 높이만큼 탑을 내려 끝에는 전체 높이만큼 내려와 있다', () => {
    const line = timeline(8);
    expect(camera(line, steps, 0)).toEqual({ landed: 0, offset: 0, scale: 1 });
    expect(camera(line, steps, line.land[0]! - 0.12).offset).toBe(0);
    const done = camera(line, steps, line.hit + 1);
    expect(done.landed).toBe(8);
    expect(done.offset).toBeCloseTo(141 + 7 * 63.45, 5);
  });

  it('11개를 넘으면 빠르게 올라가는 동안 배율을 줄였다가 꼭대기에서 되돌린다', () => {
    const line = timeline(19);
    const { from, to, minScale } = line.fast!;
    const middle = camera(line, steps, (from + to) / 2).scale;
    expect(middle).toBeLessThan(1);
    expect(middle).toBeGreaterThanOrEqual(minScale / 2.3 - 1e-9);
    expect(camera(line, steps, line.hit).scale).toBeCloseTo(1, 5);
  });
});

describe('stoneFrame', () => {
  const line = timeline(8);

  it('떨어지기 전에는 그리지 않고, 330px 위에서 떨어져 닿는 순간 가로로 눌린다', () => {
    const land = line.land[3]!;
    expect(stoneFrame(line, 3, land - 0.36)).toBeNull();
    const falling = stoneFrame(line, 3, land - 0.18)!;
    expect(falling.lift).toBeCloseTo(330 * 0.75, 5);
    expect(falling.opacity).toBe(1);
    expect(stoneFrame(line, 3, land)!.lift).toBe(0);
    const hit = stoneFrame(line, 3, land + 0.001)!;
    expect(hit.scaleX).toBeCloseTo(1.12, 2);
    expect(hit.scaleY).toBeCloseTo(0.88, 2);
    const rest = stoneFrame(line, 3, line.end)!;
    expect(rest.scaleX).toBeCloseTo(1, 2);
    expect(rest.scaleY).toBeCloseTo(1, 2);
  });

  it('탑이 올라오면 아래 돌부터 차례로 물결친다', () => {
    const t = line.up + 0.35 + 0.1;
    const bottom = stoneFrame(line, 0, t)!;
    const top = stoneFrame(line, 7, t)!;
    expect(bottom.scaleX).toBeGreaterThan(1.05);
    expect(top.scaleX).toBeCloseTo(1, 3);
  });
});

describe('heightLabel', () => {
  const line = timeline(8);
  // 아래부터 n개를 쌓았을 때 높이(mm). 마지막 돌에서 20cm 를 넘는다.
  const heights = [0, 26, 53, 80, 108, 135, 163, 190, 218];

  it('쌓는 동안은 정수 cm 로 버림하고, 마지막 돌에서 기준값을 보여준다', () => {
    expect(heightLabel(line, heights, 20, '20cm', 0)).toBe('0cm');
    expect(heightLabel(line, heights, 20, '20cm', line.land[0]! + 0.07)).toBe('1cm');
    expect(heightLabel(line, heights, 20, '20cm', line.land[6]! + 0.2)).toBe('19cm');
    expect(heightLabel(line, heights, 20, '20cm', line.hit)).toBe('20cm');
  });

  it('마지막 돌 전에 기준값에 닿으면 한 칸 낮춰 보여준다', () => {
    const early = [0, 26, 53, 80, 108, 135, 163, 201, 228];
    expect(heightLabel(line, early, 20, '20cm', line.land[6]! + 0.2)).toBe('19cm');
  });

  it('1m 부터는 0.1m 단위로 버림한다', () => {
    expect(formatClimbing(999)).toBe('99cm');
    expect(formatClimbing(1000)).toBe('1m');
    expect(formatClimbing(4999)).toBe('4.9m');
  });
});

it('달성 순간 숫자가 한 번 커졌다 돌아온다', () => {
  const line = timeline(8);
  expect(numberPop(line, line.hit)).toBe(0);
  expect(numberPop(line, line.hit + 0.09)).toBeGreaterThan(0.08);
  expect(Math.abs(numberPop(line, line.hit + 1))).toBeLessThan(0.001);
});

describe('sceneFrame', () => {
  const line = timeline(8);

  it('처음에는 홈이 보이고, 달성 후 0.5초 동안 바탕이 불투명해진다', () => {
    const start = sceneFrame(line, 0, false);
    expect(start.dim).toBe(0);
    expect(start.tint).toBe(0);
    expect(sceneFrame(line, 0.7, false).dim).toBeCloseTo(0.62, 2);
    expect(sceneFrame(line, 0.7, true).dim).toBeCloseTo(0.72, 2);
    expect(sceneFrame(line, line.hit + 0.5, false).dim).toBe(1);
  });

  it('달성 순간 덮개를 걷었다 되돌리고, 끝에는 정적 화면과 같은 값이 된다', () => {
    expect(sceneFrame(line, line.hit + 0.1, false).cover).toBeLessThan(0.8);
    const end = sceneFrame(line, line.end, false);
    expect(end).toMatchObject({
      dim: 1,
      tint: 0.75,
      title: 1,
      copy: 1,
      wish: 1,
      actions: 1,
      rise: 1,
    });
    expect(end.cover).toBeGreaterThan(0.99);
  });
});
