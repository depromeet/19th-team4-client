import type { HomeResponse } from '@moun/api/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { MobileShell } from '@/shared/components/layout/mobile-shell';

import { StoneScreen } from './stone-screen';

const home: HomeResponse = {
  wish: {
    id: 1,
    content: '올해 안에 취업하기',
    startedOn: '2026-12-01',
    dayCount: 12,
    concernCategory: 'CAREER',
  },
  stackedStones: Array.from({ length: 6 }, (_, index) => ({
    id: index + 41,
    wishId: 1,
    type: index === 0 ? 'FOUNDATION' : 'MISSION',
    status: 'STACKED',
    element: 'WOOD',
    stoneDate: '2026-12-07',
  })),
  stackedStoneCount: 6,
  receivedStones: [],
  dailyMission: { id: 99, name: '오늘의 개운법', missionDate: '2026-12-12', status: 'COMPLETED' },
};

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '');
});

async function renderTower(data = home, animateHeightInitially = false) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MobileShell>
        <StoneScreen
          page="home"
          home={data}
          fortune="오늘의 운세"
          animateHeightInitially={animateHeightInitially}
        />
      </MobileShell>
    </QueryClientProvider>,
  );
}

const stone = (index: number) => page.getByRole('button', { name: `${index}번째 돌 기록` });
const graphic = (index: number) => page.getByRole('img', { name: `${index}번째 돌`, exact: true });
const bubble = page.getByRole('region', { name: '돌 기록' });

function towerRects() {
  return home.stackedStones.map((_, i) =>
    graphic(i + 1)
      .element()
      .getBoundingClientRect(),
  );
}

it('기록을 열고 닫는 동안 돌의 크기와 간격은 그대로 두고 탑 전체를 수직 이동한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({ data: { date: '2026-12-07', name: '산책하기', record: '집 앞을 걸었다.' } }),
    ),
  );
  await renderTower();
  const initial = towerRects();
  expect(initial.map(({ x, y, width, height }) => [x, y, width, height])).toEqual([
    [146, 681, 110, 39],
    [146, 622, 110, 71],
    [146, 570, 110, 71],
    [146, 518, 110, 71],
    [146, 466, 110, 71],
    [146, 414, 110, 71],
  ]);

  function checkTower() {
    const current = towerRects();
    const shift = current[0]!.top - initial[0]!.top;
    current.forEach((rect, i) => {
      expect(rect.width).toBe(initial[i]!.width);
      expect(rect.height).toBe(initial[i]!.height);
      expect(rect.left).toBe(initial[i]!.left);
      expect(rect.top - initial[i]!.top).toBeCloseTo(shift, 2);
    });
    return shift;
  }

  await stone(6).click();
  await expect.element(bubble.getByText('집 앞을 걸었다.')).toBeInTheDocument();
  const record = bubble.element();
  expect(record.getBoundingClientRect().width).toBeLessThan(322);
  expect(getComputedStyle(record).transformOrigin).toBe(`161px ${record.clientHeight}px`);
  checkTower();
  await expect.poll(checkTower).toBeCloseTo(208, 1);
  await expect.poll(() => record.getBoundingClientRect().width).toBe(322);
  expect(stone(6).element().getBoundingClientRect().top).toBeCloseTo(initial[1]!.top, 1);
  expect(record.getBoundingClientRect().bottom).toBe(597);
  await userEvent.keyboard('{Escape}');
  checkTower();
  await expect
    .poll(
      () => {
        const width = record.getBoundingClientRect().width;
        return width > 0 && width < 322;
      },
      { interval: 16 },
    )
    .toBe(true);
  await expect.poll(checkTower).toBeCloseTo(0, 1);
});

it('돌탑 진입 중 기록을 열어도 이동이 끝나면 말풍선과 돌 사이가 25px이다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ data: { date: '2026-12-07', name: '산책하기' } })),
  );
  await renderTower(home, true);
  const trigger = stone(2).element() as HTMLButtonElement;
  const tower = trigger.closest('[data-open]')!;
  expect(tower.getBoundingClientRect().bottom).toBeLessThan(720);
  // 브라우저가 애니메이션 종료를 기다리지 않도록 즉시 누른다.
  trigger.click();
  await expect.element(bubble.getByText('산책하기')).toBeInTheDocument();
  await expect.poll(() => tower.getBoundingClientRect().bottom).toBe(720);
  await expect
    .poll(
      () => trigger.getBoundingClientRect().top - bubble.element().getBoundingClientRect().bottom,
    )
    .toBeCloseTo(25, 1);
});

it('말풍선이 닫히는 중 다른 돌을 열면 새 버튼은 새 말풍선만 가리킨다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => Response.json({ data: { date: '2026-12-07', name: '산책하기' } })),
  );
  await renderTower();
  const next = stone(5).element() as HTMLButtonElement;
  await stone(6).click();
  const previous = bubble.element();
  await expect.poll(() => previous.getBoundingClientRect().width).toBe(322);

  await userEvent.keyboard('{Escape}');
  next.click();
  await expect.poll(() => next.getAttribute('aria-controls'), { interval: 10 }).toBeTruthy();
  const current = document.getElementById(next.getAttribute('aria-controls')!);
  expect(previous.isConnected).toBe(true);
  expect(previous.hasAttribute('inert')).toBe(true);
  expect(current).not.toBe(previous);
  expect(current?.getAttribute('aria-label')).toBe('돌 기록');
  expect(current?.hasAttribute('inert')).toBe(false);
  await expect.poll(() => previous.isConnected).toBe(false);
});

it('돌마다 이미지 비율이 달라도 첫 미션돌 하단과 선택한 돌 위 말풍선 간격을 유지한다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({ data: { date: '2026-12-07', name: '산책하기', record: '공원을 걸었다.' } }),
    ),
  );
  await renderTower();

  async function changeImage(index: number, height: number) {
    const img = graphic(index).element().querySelector('img')!;
    // 고정된 CSS 높이로 덮어쓰지 않고 원본 비율이 다른 이미지의 로딩을 재현한다.
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="${height}"/>`;
    img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
    await img.decode();
  }

  await changeImage(1, 45);
  await changeImage(2, 55);
  await changeImage(3, 65);
  await changeImage(4, 100);
  const initial = towerRects();
  expect(initial[0]!.height).toBeLessThan(39);
  expect(initial[1]!.height).toBeLessThan(71);
  expect(initial[3]!.height).toBeGreaterThan(85);
  for (let i = 1; i < initial.length; i++) {
    expect(initial[i]!.bottom - initial[i - 1]!.top).toBeCloseTo(i === 1 ? 12 : 19, 1);
  }

  async function checkPosition() {
    await expect
      .poll(() => graphic(4).element().getBoundingClientRect().bottom)
      .toBeCloseTo(initial[1]!.bottom, 1);
    await expect
      .poll(
        () =>
          graphic(4).element().getBoundingClientRect().top -
          bubble.element().getBoundingClientRect().bottom,
      )
      .toBeCloseTo(25, 1);
  }

  await stone(4).click();
  await expect.element(bubble.getByText('산책하기')).toBeVisible();
  await checkPosition();
  await changeImage(4, 60);
  expect(graphic(4).element().getBoundingClientRect().height).toBeLessThan(71);
  await checkPosition();
  await changeImage(3, 85);
  await checkPosition();
  await userEvent.keyboard('{Escape}');
  await expect
    .poll(() => graphic(2).element().getBoundingClientRect().bottom)
    .toBeCloseTo(initial[1]!.bottom, 1);
});

it('선택한 돌의 기록만 조회하고 다른 돌로 바꾸면 해당 날짜와 개운법을 보여준다', async () => {
  const fetchStone = vi.fn(async (url: string) => {
    if (url.endsWith('/stones/42'))
      return Response.json({
        status: 200,
        data: {
          date: '2026-12-07',
          name: '초록 물건 두기',
          record: '책상에 화분을 놓았다.',
        },
      });
    if (url.endsWith('/stones/46'))
      return Response.json({
        status: 200,
        data: {
          date: '2026-12-11',
          name: '일찍 일어나기',
          record: null,
        },
      });
    throw Error('다른 돌을 조회했습니다');
  });
  vi.stubGlobal('fetch', fetchStone);
  await renderTower();
  expect(fetchStone).not.toHaveBeenCalled();

  await stone(2).click();
  await expect.element(bubble.getByText('초록 물건 두기')).toBeVisible();
  expect(fetchStone).toHaveBeenCalledTimes(1);
  await expect.element(bubble.getByText('26년 12월 7일')).toBeVisible();
  await expect.element(bubble.getByText('책상에 화분을 놓았다.')).toBeVisible();
  await expect.poll(() => bubble.element().getBoundingClientRect().width).toBe(322);
  const shortHeight = bubble.element().getBoundingClientRect().height;
  expect(shortHeight).toBeLessThan(300);
  await expect.poll(() => stone(2).element().getBoundingClientRect().bottom).toBeCloseTo(693, 0);
  await expect.poll(() => stone(2).element().getBoundingClientRect().height).toBeCloseTo(71, 0);
  await expect.poll(() => stone(3).element().getBoundingClientRect().bottom).toBeCloseTo(641, 0);

  await stone(2).click();
  await expect.element(bubble).not.toBeInTheDocument();

  await stone(6).click();
  await expect.element(bubble.getByText('일찍 일어나기')).toBeVisible();
  await expect.element(bubble.getByText('26년 12월 11일')).toBeVisible();
  await expect.element(bubble.getByText('책상에 화분을 놓았다.')).not.toBeInTheDocument();
  await expect.poll(() => bubble.element().getBoundingClientRect().width).toBe(322);
  expect(bubble.element().getBoundingClientRect().height).toBeLessThan(shortHeight);
  await expect.poll(() => stone(6).element().getBoundingClientRect().bottom).toBeCloseTo(693, 0);

  await page.getByRole('button', { name: '돌 기록 닫기' }).click({ position: { x: 10, y: 400 } });
  await expect.element(bubble).not.toBeInTheDocument();
});

async function openPendingRecord() {
  const pending = Promise.withResolvers<Response>();
  const fetchStone = vi.fn(async (url: string) => {
    if (url.endsWith('/stones/42')) return pending.promise;
    if (url.endsWith('/stones/46'))
      return Response.json({
        data: { date: '2026-12-11', name: '산책하기', record: '공원을 걸었다.' },
      });
    throw Error('다른 돌을 조회했습니다');
  });
  vi.stubGlobal('fetch', fetchStone);
  await renderTower();
  await stone(2).click();
  await expect.element(bubble.getByRole('status')).toBeInTheDocument();
  expect(fetchStone).toHaveBeenCalledTimes(1);

  // 요청을 취소해도 응답이 뒤늦게 도착하는 경우를 재현한다.
  return async function resolveFirstRecord() {
    const response = Response.json({
      data: { date: '2026-12-07', name: '화분 돌보기', record: '화분에 물을 줬다.' },
    });
    pending.resolve(response);
    await expect.poll(() => response.bodyUsed).toBe(true);
    await new Promise(requestAnimationFrame);
  };
}

it('다른 돌을 연 뒤 이전 응답이 늦게 도착해도 현재 돌의 기록을 유지한다', async () => {
  const resolveFirstRecord = await openPendingRecord();
  await userEvent.keyboard('{Escape}');
  await stone(6).click();
  await expect.element(bubble.getByText('공원을 걸었다.')).toBeVisible();

  await resolveFirstRecord();
  await expect.element(stone(6)).toHaveAttribute('aria-expanded', 'true');
  await expect.element(bubble.getByText('공원을 걸었다.')).toBeVisible();
  await expect.element(page.getByText('화분에 물을 줬다.')).not.toBeInTheDocument();
});

it('조회 중 말풍선을 닫으면 늦게 도착한 응답이 말풍선을 다시 열지 않는다', async () => {
  const resolveFirstRecord = await openPendingRecord();
  await userEvent.keyboard('{Escape}');
  await expect.element(bubble).not.toBeInTheDocument();

  await resolveFirstRecord();
  await expect.element(stone(2)).toHaveAttribute('aria-expanded', 'false');
  await expect.element(bubble).not.toBeInTheDocument();
});

it('주춧돌에는 기록 버튼이 없고 눌러도 상세 조회나 이동이 일어나지 않는다', async () => {
  const fetchStone = vi.fn();
  vi.stubGlobal('fetch', fetchStone);
  await renderTower();
  const before = towerRects();
  await expect.element(stone(1)).not.toBeInTheDocument();
  await graphic(1).click();
  await expect.element(bubble).not.toBeInTheDocument();
  expect(fetchStone).not.toHaveBeenCalled();
  expect(towerRects().map((rect) => rect.top)).toEqual(before.map((rect) => rect.top));
});

it('미션돌 기록 조회에 실패하면 재시도할 수 있다', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ message: '실패' }, { status: 500 }))
      .mockResolvedValueOnce(
        Response.json({ status: 200, data: { date: '2026-12-01', name: '산책하기' } }),
      ),
  );
  await renderTower();
  await stone(2).click();
  await expect.element(bubble.getByRole('alert')).toBeVisible();
  await expect.poll(() => stone(2).element().getBoundingClientRect().bottom).toBeCloseTo(693, 0);
  await bubble.getByRole('button', { name: '다시 시도' }).click();
  await expect.element(bubble.getByText('산책하기')).toBeVisible();
  await userEvent.keyboard('{Escape}');
  await expect.element(bubble).not.toBeInTheDocument();
});

it('돌이 8개까지는 스크롤하지 않고, 9개부터 넘친 만큼 스크롤하며 맨 위로 버튼을 보여준다', async () => {
  const withStones = (count: number) => ({
    ...home,
    stackedStoneCount: count,
    stackedStones: Array.from({ length: count }, (_, i) => ({
      ...home.stackedStones[i ? 1 : 0]!,
      id: i + 1,
    })),
  });
  const top = page.getByRole('button', { name: '돌탑 맨 위로 이동' });
  for (const [width, height] of [
    [402, 874],
    [390, 844],
  ] as const) {
    await page.viewport(width, height);
    const eight = await renderTower(withStones(8));
    const tower = page.getByLabelText('돌탑', { exact: true });
    await new Promise(requestAnimationFrame);
    expect(tower.element().scrollHeight).toBe(tower.element().clientHeight);
    await expect.element(top).not.toBeInTheDocument();
    const summit = graphic(8).element().getBoundingClientRect().top;
    const base = graphic(1).element().getBoundingClientRect().bottom;
    await eight.unmount();
    const nine = await renderTower(withStones(9));
    await expect.element(top).toBeVisible();
    // 꼭대기 높이는 그대로 두고 바닥이 아래로 내려간다.
    expect(tower.element().scrollTop).toBe(0);
    expect(graphic(9).element().getBoundingClientRect().top).toBe(summit);
    expect(graphic(1).element().getBoundingClientRect().bottom).toBeGreaterThan(base);
    await nine.unmount();
    // 쌓은 직후(높이 표시 등장 효과)에도 8개면 스크롤하지 않는다.
    const stacked = await renderTower(withStones(8), true);
    await new Promise(requestAnimationFrame);
    expect(tower.element().scrollHeight).toBe(tower.element().clientHeight);
    await stacked.unmount();
  }
  await page.viewport(402, 874);
});

it('작은 화면에서 스크롤한 돌을 선택해도 말풍선과 개운법을 볼 수 있고 닫으면 원래 위치로 돌아간다', async () => {
  await page.viewport(320, 568);
  try {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        Response.json({
          status: 200,
          data: { date: '2026-12-01', name: '산책하기', record: '공원을 걸었다. '.repeat(30) },
        }),
      ),
    );
    await renderTower({
      ...home,
      stackedStoneCount: 16,
      stackedStones: Array.from({ length: 16 }, (_, i) => ({
        ...home.stackedStones[i ? 1 : 0]!,
        id: i + 1,
      })),
    });
    const heading = page.getByRole('heading', { name: home.wish.content }).element();
    const tower = page.getByLabelText('돌탑', { exact: true }).element();
    stone(3).element().scrollIntoView({ block: 'center' });
    await expect.poll(() => tower.scrollTop).toBeGreaterThan(0);
    // 헤더는 고정 레이어라 스크롤해도 가리지 않는다.
    expect(heading.checkVisibility({ opacityProperty: true })).toBe(true);
    const before = stone(3).element().getBoundingClientRect().bottom;
    await stone(3).click();
    await expect.element(bubble.getByText('산책하기')).toBeVisible();
    await expect.poll(() => stone(3).element().getBoundingClientRect().bottom).toBeCloseTo(516, 0);
    await expect.poll(() => bubble.element().getBoundingClientRect().height).toBeCloseTo(339, 0);
    await stone(3).click();
    await expect
      .poll(() => stone(3).element().getBoundingClientRect().bottom)
      .toBeCloseTo(before, 0);
    await page.getByRole('button', { name: '돌탑 맨 위로 이동' }).click();
    await expect.poll(() => tower.scrollTop).toBe(0);
  } finally {
    await page.viewport(402, 874);
  }
});

it('화면이 바뀌어도 말풍선과 선택한 미션돌이 헤더 아래에 함께 보인다', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () =>
      Response.json({
        data: { date: '2026-12-07', name: '산책하기', record: '공원을 걸었다. '.repeat(30) },
      }),
    ),
  );
  await renderTower();
  await stone(6).click();
  await expect.element(bubble.getByText('산책하기')).toBeVisible();
  try {
    for (const [width, height] of [
      [674, 1025],
      [667, 375],
      [375, 667],
      [402, 874],
    ] as const) {
      await page.viewport(width, height);
      await expect
        .poll(() => {
          const box = bubble.element().getBoundingClientRect();
          const selected = stone(6).element().getBoundingClientRect();
          return (
            box.top >= 56 &&
            box.left >= 24 &&
            box.right <= width - 24 &&
            selected.bottom <= height &&
            selected.top - box.bottom === (height <= 500 ? 12 : 25)
          );
        })
        .toBe(true);
    }
  } finally {
    await page.viewport(402, 874);
  }
});

it('늦게 도착한 기록의 길이에 맞춰 말풍선 높이가 부드럽게 변한다', async () => {
  const resolveRecord = await openPendingRecord();
  await expect.poll(() => bubble.element().getBoundingClientRect().width).toBe(322);
  const box = bubble.element();
  const initial = box.clientHeight;
  const heightTransition = () =>
    box
      .getAnimations({ subtree: true })
      .some(
        (animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === 'height',
      );
  await resolveRecord();
  await expect.poll(heightTransition, { interval: 10 }).toBe(true);
  await expect.poll(() => box.clientHeight).toBeGreaterThan(initial);
});
