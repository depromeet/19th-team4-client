import { expect, type Locator, type Page, test } from '@playwright/test';

import { formatHeight, towerHeightMm } from '../src/shared/utils/tower-height';

/** mockMission 의 돌 id 로 계산한 홈 높이 */
const heightOf = (ids: number[]) => formatHeight(towerHeightMm(ids.map((id) => ({ id }))));

const recordRequest = (page: Page) =>
  page.waitForRequest((req) => req.method() === 'POST' && req.url().endsWith('/complete'));

test('처음에는 다시 뽑기 버튼을 눌러도 안내만 닫히고, 재방문하면 바로 다시 뽑을 수 있다', async ({
  page,
}) => {
  await page.goto('/missions/1');
  const guide = page.getByRole('dialog', { name: '하루 한 번 다른 개운법을 뽑을 수 있어요' });
  await expect(guide).toBeVisible();

  const icon = await visibleBox(page.locator('[aria-label="미션 다시 뽑기"]'));
  const highlight = guide.getByRole('button', { name: '다시 뽑기 안내 닫기' });
  expect(await visibleBox(highlight)).toEqual(icon);
  await page.mouse.click(icon.x + icon.width / 2, icon.y + icon.height / 2);
  await expect(guide).toBeHidden();
  await expect(page.getByRole('alertdialog')).toHaveCount(0);

  await page.reload();
  await page.getByRole('button', { name: '미션 다시 뽑기' }).click();
  await expect(page.getByRole('alertdialog')).toBeVisible();
});

test('안내가 떠 있을 때 실천 버튼 위치를 눌러도 안내만 닫힌다', async ({ page, isMobile }) => {
  await page.goto('/missions/1');
  const guide = page.getByRole('dialog', { name: /하루 한 번/ });
  await expect(guide).toBeVisible();
  const button = await visibleBox(page.getByText('실천했어요', { exact: true }));
  const x = button.x + button.width / 2;
  const y = button.y + button.height / 2;
  if (isMobile) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await expect(guide).toBeHidden();
  await expect(page.getByRole('button', { name: '실천했어요' })).toBeEnabled();
  await expect(page).toHaveURL(/\/missions\/1$/);
});

async function openMission(page: Page, id = 1) {
  await page.goto(`/missions/${id}`);
  await page.getByRole('button', { name: '다시 뽑기 안내 닫기' }).click();
}

test.describe('개운 미션 상세 → 실천 기록', () => {
  test('다시 뽑기는 확인한 뒤에 새 미션으로 바뀌고, 횟수를 다 쓰면 언제 다시 생기는지 알린다', async ({
    page,
  }) => {
    await openMission(page);
    await expect(page.getByRole('heading', { name: /책상 위에 초록색 물건/ })).toBeVisible();
    await expect(page.getByText('오늘 다시 뽑기 1회 남았어요')).toBeVisible();

    await page.getByRole('button', { name: '미션 다시 뽑기' }).click();
    const dialog = page.getByRole('alertdialog', { name: '개운법을 다시 뽑을까요?' });
    await dialog.getByRole('button', { name: '취소' }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/missions\/1$/);

    await page.getByRole('button', { name: '미션 다시 뽑기' }).click();
    await dialog.getByRole('button', { name: '다시 뽑기' }).click();
    await expect(page).toHaveURL(/\/missions\/2$/);
    await expect(page.getByRole('heading', { name: /빨간 펜으로/ })).toBeVisible();
    await expect(page.getByText('火 채우기 · 1분 · 오후 추천')).toBeVisible();
    await expect(page.getByText('오늘 다시 뽑기를 모두 사용했어요')).toBeVisible();
    await page.getByRole('button', { name: '미션 다시 뽑기' }).click();
    await expect(page.getByText('다시 뽑기는 내일 오전 9시에 다시 생겨요')).toBeVisible();
    await expect(dialog).toBeHidden();
  });

  test('실천했어요를 누르면 기록 화면으로 가고, 뒤로 가기는 미션으로, 닫기는 홈으로 간다', async ({
    page,
  }) => {
    await openMission(page);
    await page.getByRole('button', { name: '실천했어요' }).click();
    await expect(page).toHaveURL(/\/missions\/1\/record$/);
    await expect(page.getByRole('heading', { name: '오늘의 실천을 남겨볼까요?' })).toBeVisible();

    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/missions\/1$/);

    await page.goto('/missions/1/record');
    await page.getByRole('link', { name: '기록 그만두기' }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test('미션에 바로 들어와 뒤로 가면 약관이 아니라 홈으로 간다', async ({ page, browserName }) => {
    // Navigation API 가 있어야 앱 밖(about:blank) 기록을 구분한다.
    test.skip(browserName !== 'chromium', 'Navigation API 필요');
    await openMission(page);
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/home$/);

    const record = await page.context().newPage();
    await record.goto('/missions/1/record');
    await record.getByRole('link', { name: '기록 그만두기' }).click();
    await expect(record).toHaveURL(/\/home$/);
  });

  test('한 줄 기록과 함께 돌을 받으면 돌 끌어 올리기로 가고, 돌아오면 실천을 마친 상태다', async ({
    page,
  }) => {
    await openMission(page);
    await page.getByRole('button', { name: '실천했어요' }).click();
    const submit = page.getByRole('button', { name: '기록하고 행운돌 받기' });
    await expect(submit).toBeDisabled();

    // 50자를 넘겨도 입력은 막지 않고, 에러로 알리며 기록할 수 없다.
    const memo = page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' });
    await memo.fill('가'.repeat(60));
    await expect(memo).toHaveValue('가'.repeat(60));
    await expect(page.getByText('60/50')).toBeVisible();
    await expect(page.getByText('50자까지 쓸 수 있어요', { exact: true })).toBeVisible();
    await expect(submit).toBeDisabled();

    await memo.fill('  초록 펜 올려두고 미뤄둔 지원서 하나 냄  ');
    const request = recordRequest(page);
    await submit.click();
    expect((await request).postDataJSON()).toEqual({
      record: '초록 펜 올려두고 미뤄둔 지원서 하나 냄',
    });

    await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
    // 기록 화면은 돌 끌어 올리기로 바뀌었으므로 한 번 뒤로 가면 미션이다.
    await page.goBack();
    await expect(page).toHaveURL(/\/missions\/1$/);
    await expect(page.getByRole('button', { name: '오늘의 실천을 마쳤어요' })).toBeDisabled();
    await expect(page.getByRole('button', { name: '미션 다시 뽑기' })).toHaveCount(0);
    // 캐시뿐 아니라 저장된 상태도 완료다.
    await page.reload();
    await expect(page.getByRole('button', { name: '오늘의 실천을 마쳤어요' })).toBeDisabled();
  });

  test('기록 없이도 돌을 받을 수 있다', async ({ page }) => {
    await page.goto('/missions/1/record');
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록 안하기' }).click();
    expect((await request).postDataJSON()).toEqual({});
    await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
  });

  test('저장 중에 기록 화면을 떠나면 기록만 남고 화면은 이동하지 않는다', async ({ page }) => {
    await openMission(page);
    await page.getByRole('button', { name: '실천했어요' }).click();
    const resume = await pauseRequest(page, '/complete');
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록 안하기' }).click();
    await request;
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/missions\/1$/);

    await resume();
    await expect(page.getByRole('button', { name: '오늘의 실천을 마쳤어요' })).toBeDisabled();
    await expect(page).toHaveURL(/\/missions\/1$/);
  });

  test('이모지는 한 글자로 세고 그대로 기록된다', async ({ page }) => {
    await page.goto('/missions/1/record');
    const memo = page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' });
    await memo.fill('🍀'.repeat(50));
    await expect(page.getByText('50/50')).toBeVisible();
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
    expect((await request).postDataJSON()).toEqual({ record: '🍀'.repeat(50) });
    await expect(page).toHaveURL(/\/towers\/1\/lift/);
  });

  test('실천 완료 요청이 실패하면 기록을 유지하고 다시 시도한다', async ({ page }) => {
    await page.goto('/missions/1/record');
    const memo = page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' });
    await memo.fill('오늘 실천했어요');
    await failNextRequest(page, '/complete');
    await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
    await expect(page.getByText('미션 완료를 저장하지 못했어요. 다시 시도해주세요')).toBeVisible();
    await expect(memo).toHaveValue('오늘 실천했어요');
    await expect(page).toHaveURL(/\/missions\/1\/record$/);
    await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
    await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
  });

  test('지난 미션 주소로 들어오면 오늘의 미션으로 바꿔 보여준다', async ({ page }) => {
    await openMission(page, 999);
    await expect(page).toHaveURL(/\/missions\/1$/);
    await expect(page.getByRole('heading', { name: /책상 위에 초록색 물건/ })).toBeVisible();
    await expect(page.getByRole('button', { name: '뒤로 가기' })).toBeVisible();
  });
});

function mockMission({
  received,
  count = 1,
  assetUrl,
}: {
  received: boolean;
  count?: number;
  assetUrl?: string;
}) {
  const originalFetch = window.fetch.bind(window);
  let stacked = false;
  const foundation = {
    id: 1,
    wishId: 1,
    type: 'FOUNDATION',
    status: 'STACKED',
    element: 'WOOD',
    stoneDate: '2026-01-01',
  };
  const stone = {
    id: 2,
    wishId: 1,
    assetUrl,
    type: 'MISSION',
    status: 'RECEIVED',
    element: 'WOOD',
    stoneDate: '2026-01-01',
  };
  const tower = [
    foundation,
    ...Array.from({ length: count - 1 }, (_, i) => ({ ...stone, id: i + 3, status: 'STACKED' })),
  ];
  const daily = {
    id: 5,
    missionDate: '2026-01-01',
    status: 'ASSIGNED',
    drawNo: 1,
    remainingRedraws: 1,
    mission: {
      code: 'wood-test-01',
      name: '책상에 초록 물건 하나 두기',
      element: 'WOOD',
      description: '설명',
      durationMinutes: 1,
      recommendedTime: 'MORNING',
      illustrationUrl: null,
    },
    sajuReason: { text: '사주 이유', source: 'WRITTEN' },
    wishReason: { text: '소원 이유', source: 'WRITTEN', status: 'READY' },
  };
  window.fetch = async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const requestUrl = new URL(url, window.location.origin);
    if (requestUrl.searchParams.has('_rsc')) return originalFetch(input, init);
    const path = requestUrl.pathname.replace(/^\/api(?=\/)/, '');
    if (
      ![
        '/home',
        '/fortunes/today',
        '/daily-missions/today',
        '/daily-missions/5/complete',
        '/stones/2/stack',
        '/stones/2',
      ].includes(path)
    )
      return originalFetch(input, init);
    const calls = JSON.parse(sessionStorage.getItem('test-api-calls') ?? '[]') as string[];
    calls.push(`${init?.method ?? 'GET'} ${path}`);
    sessionStorage.setItem('test-api-calls', JSON.stringify(calls));
    if (
      !requestUrl.pathname.startsWith('/api/') ||
      init?.credentials !== 'same-origin' ||
      new Headers(init?.headers).has('authorization')
    )
      return Response.json({ code: 'UNAUTHORIZED' }, { status: 401 });
    if (path === '/daily-missions/5/complete') {
      sessionStorage.setItem('test-record', String(init?.body));
      received = true;
      return Response.json({ status: 200, data: stone });
    }
    if (path === '/stones/2/stack') {
      stacked = true;
      return Response.json({ status: 200, data: { ...stone, status: 'STACKED' } });
    }
    if (path === '/stones/2' && stacked) {
      const { record } = JSON.parse(sessionStorage.getItem('test-record') ?? '{}');
      return Response.json({
        status: 200,
        data: { date: stone.stoneDate, name: daily.mission.name, record },
      });
    }
    if (path === '/daily-missions/today')
      return Response.json({
        status: 200,
        data: { ...daily, status: received ? 'COMPLETED' : 'ASSIGNED' },
      });
    if (path === '/fortunes/today')
      return Response.json({ status: 200, data: { headline: '오늘' } });
    if (path === '/home')
      return Response.json({
        status: 200,
        data: {
          wish: {
            id: 1,
            content: '소원',
            startedOn: '2026-01-01',
            dayCount: 1,
          },
          dailyMission: {
            id: 5,
            name: daily.mission.name,
            element: daily.mission.element,
            missionDate: daily.missionDate,
            status: received ? 'COMPLETED' : 'ASSIGNED',
          },
          stackedStones: stacked ? [...tower, { ...stone, status: 'STACKED' }] : tower,
          receivedStones: received && !stacked ? [stone] : [],
          stackedStoneCount: stacked ? count + 1 : count,
        },
      });
    return Response.json({}, { status: 404 });
  };
}

test('미션을 기록하고 쌓은 돌을 누르면 수행한 개운법과 기록이 보인다', async ({ page }) => {
  await page.addInitScript(mockMission, { received: false });
  await page.goto('/home');
  await page.getByRole('button', { name: /상세 보기/ }).click();
  await expect(page).toHaveURL(/\/missions\/5$/);
  await page.getByRole('button', { name: '다시 뽑기 안내 닫기' }).click();
  await page.getByRole('button', { name: '실천했어요' }).click();
  await page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' }).fill('오늘 실천했어요');
  const resumeHome = await pauseRequest(page, '/home');
  await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
  await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=2$/);
  const handle = page.getByRole('button', { name: '돌을 끌어 올려 쌓기' });
  await expect(handle).toBeVisible();
  await resumeHome();
  await handle.press('Enter');
  await expect(page).toHaveURL(/\/home\?stacked=1$/);
  await expect(page.getByText(heightOf([1, 2]))).toBeVisible();
  await expect(page.getByText('내일의 개운법')).toBeVisible();
  await page.getByRole('button', { name: '2번째 돌 기록' }).click();
  const detail = page.getByRole('region', { name: '돌 기록' });
  await expect(detail.getByText('책상에 초록 물건 하나 두기')).toBeVisible();
  await expect(detail.getByText('오늘 실천했어요')).toBeVisible();
  await expect(detail.getByText('26년 1월 1일')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(page.getByText('내일의 개운법')).toBeVisible();
  const result = await page.evaluate(() => ({
    calls: JSON.parse(sessionStorage.getItem('test-api-calls') ?? '[]') as string[],
    record: JSON.parse(sessionStorage.getItem('test-record') ?? 'null'),
  }));
  expect(result.record).toEqual({ record: '오늘 실천했어요' });
  expect(result.calls).toContain('GET /daily-missions/today');
  expect(result.calls.indexOf('POST /daily-missions/5/complete')).toBeLessThan(
    result.calls.indexOf('POST /stones/2/stack'),
  );
  expect(result.calls.indexOf('GET /stones/2')).toBeGreaterThan(
    result.calls.indexOf('POST /stones/2/stack'),
  );
});

async function visibleBox(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`${locator}가 보이지 않아요.`);
  return box;
}

for (const viewport of [
  { width: 393, height: 659 },
  { width: 402, height: 874 },
]) {
  test(`조정된 돌탑 위치에서 돌을 끌어 올려 쌓는다 (${viewport.height}px)`, async ({
    page,
    browserName,
  }) => {
    // WebKit은 MSW가 중계한 이미지 요청을 가로챌 수 없어 기본 이미지 경로를 검증한다.
    const assetUrl =
      browserName === 'chromium' ? 'https://assets.example.com/stone.webp' : undefined;
    if (assetUrl) {
      await page
        .context()
        .route(assetUrl, (route) => route.fulfill({ path: 'public/images/stone/mission.webp' }));
    }
    const src = assetUrl ?? '/images/stone/mission.webp';
    await page.addInitScript(mockMission, { received: true, assetUrl });
    await page.setViewportSize(viewport);
    await page.goto('/towers/1/lift');
    const draggable = page.getByRole('button', { name: '돌을 끌어 올려 쌓기' });
    const target = page.getByRole('img', { name: '1번째 돌' });
    await expect(draggable).toBeVisible();
    const stone = await visibleBox(draggable);
    const tower = await visibleBox(target);
    const x = stone.x + stone.width / 2;
    const y = stone.y + stone.height / 2;
    const targetX = tower.x + tower.width / 2;
    const targetY = tower.y - stone.height / 2 + 55;
    const hint = page.getByText('끌어 올리기', { exact: true });
    const hintBefore = await visibleBox(hint);
    await expect(draggable.locator('img')).toHaveAttribute('src', src);
    await expect(page.getByRole('button', { name: '돌탑 보기' })).toHaveCount(0);
    await expect(page.getByText(/\d+cm/)).toHaveCount(0);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(targetX, targetY - 30, { steps: 20 });
    await expect
      .poll(async () => {
        const moved = await visibleBox(draggable);
        return moved.y + moved.height / 2;
      })
      .toBeLessThan(targetY - 20);
    expect((await visibleBox(hint)).y).toBeCloseTo(hintBefore.y, 0);
    const samples = page.evaluate(async () => {
      const positions: number[] = [];
      const deadline = performance.now() + 3000;
      while (positions.length < 60 && performance.now() < deadline) {
        await new Promise(requestAnimationFrame);
        const rect = document.querySelector('img[alt="2번째 돌"]')?.getBoundingClientRect();
        if (rect?.height) positions.push(rect.top);
      }
      return positions;
    });
    await page.mouse.up();
    await expect(page).toHaveURL(/\/home\?stacked=1$/);
    const placed = page.getByRole('img', { name: '2번째 돌' });
    await expect(placed).toHaveAttribute('src', src);
    await expect(page.getByText(heightOf([1, 2]))).toBeVisible();
    const positions = await samples;
    const landingY = targetY - stone.height / 2;
    expect(positions.length).toBeGreaterThan(2);
    expect(positions[0]).toBeCloseTo(landingY, 0);
    expect((await visibleBox(placed)).y).toBeCloseTo(landingY, 0);
    expect(
      Math.max(...positions.slice(1).map((top, i) => Math.abs(top - positions[i]!))),
    ).toBeLessThan(1);
  });
}

test('긴 돌탑은 완료 후 맨 위로 복귀하고 새 돌 한 칸만 내려온다', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 659 });
  await page.addInitScript(mockMission, { received: false, count: 9 });
  await page.goto('/home');
  const top = page.getByRole('img', { name: '9번째 돌', exact: true });
  const start = await visibleBox(top);
  const tower = page.getByLabel('돌탑', { exact: true });
  await tower.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
  expect((await visibleBox(top)).y).toBeLessThan(start.y);
  await page.getByRole('button', { name: '완료', exact: true }).click();
  const handle = page.getByRole('button', { name: '돌을 끌어 올려 쌓기' });
  await expect(handle).toBeVisible();
  expect((await visibleBox(top)).y).toBeCloseTo(start.y, 0);
  const before = await visibleBox(handle);
  await failNextRequest(page, '/stack');
  await handle.press('Enter');
  await expect(page.getByText('돌을 쌓지 못했어요. 다시 시도해주세요')).toBeVisible();
  await expect.poll(async () => (await visibleBox(handle)).y).toBeCloseTo(before.y, 1);

  const resume = await pauseRequest(page, '/stack');
  await handle.press('Enter');
  await expect(handle).toBeDisabled();
  const landed = await visibleBox(handle);
  expect(landed.y).toBeCloseTo(start.y - 45, 0);
  // WebKit은 첫 requestAnimationFrame 전에 CSS 애니메이션을 진행할 수 있다.
  const pause = await page.addStyleTag({
    content: '[data-landing="true"] { animation-play-state: paused !important; }',
  });
  await resume();
  await expect(page).toHaveURL(/\/home\?stacked=1$/);
  const placed = page.getByRole('img', { name: '10번째 돌' });
  await expect(placed).toBeVisible();
  expect((await visibleBox(placed)).y).toBeCloseTo(landed.y, 0);
  await pause.evaluate((style) => style.parentNode?.removeChild(style));
  await expect(page.getByText(heightOf([1, 3, 4, 5, 6, 7, 8, 9, 10, 2]))).toBeVisible();
  await expect.poll(async () => (await visibleBox(placed)).y).toBeCloseTo(start.y, 0);
});

test('홈에서 개운법 제목을 눌러도 미션을 연다', async ({ page }) => {
  await page.goto('/home');
  const title = await visibleBox(page.getByText(/책상 위에 초록색 물건/));
  await page.mouse.click(title.x + 4, title.y + title.height / 2);
  await expect(page).toHaveURL(/\/missions\/1$/);
});

async function failNextRequest(page: Page, suffix: string) {
  await page.evaluate((suffix) => {
    const original = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (!String(input).endsWith(suffix)) return original(input, init);
      window.fetch = original;
      return Promise.resolve(Response.json({ code: 'SERVER_ERROR' }, { status: 500 }));
    };
  }, suffix);
}

async function pauseRequest(page: Page, suffix: string) {
  await page.evaluate((suffix) => {
    const fetch = window.fetch.bind(window);
    const ready = new Promise((resolve) =>
      window.addEventListener('resume-request', resolve, { once: true }),
    );
    window.fetch = async (input, init) => {
      const response = await fetch(input, init);
      if (String(input).endsWith(suffix)) await ready;
      return response;
    };
  }, suffix);
  return () => page.evaluate(() => window.dispatchEvent(new Event('resume-request')));
}

test('홈 완료는 노트 없이 한 번만 요청하고 응답으로 받은 돌을 쌓는다', async ({ page }) => {
  await page.goto('/home');
  const complete = page.getByRole('button', { name: '완료', exact: true });
  await expect(complete).toBeEnabled();
  const resume = await pauseRequest(page, '/complete');
  const requests: string[] = [];
  page.on('request', (req) => {
    if (req.url().endsWith('/complete')) requests.push(req.postData() ?? '');
  });
  await complete.dblclick();
  await expect(complete).toBeDisabled();
  await expect(page.getByRole('button', { name: /상세 보기/ })).toBeDisabled();
  await expect(page).toHaveURL(/\/home$/);
  await resume();
  await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
  await expect(page.getByRole('button', { name: '돌을 끌어 올려 쌓기' })).toBeVisible();
  expect(requests).toEqual(['{}']);
});

test('홈에서 완료 요청이 실패하면 이동하지 않고 다시 시도할 수 있다', async ({ page }) => {
  await page.goto('/home');
  const complete = page.getByRole('button', { name: '완료', exact: true });
  await expect(complete).toBeEnabled();
  await failNextRequest(page, '/complete');
  await complete.click();
  await expect(page.getByText('미션 완료를 저장하지 못했어요. 다시 시도해주세요')).toBeVisible();
  await expect(page).toHaveURL(/\/home$/);
  await complete.click();
  await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
});
