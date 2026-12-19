import { expect, type Page, test } from '@playwright/test';

const recordRequest = (page: Page) =>
  page.waitForRequest((req) => req.method() === 'POST' && req.url().endsWith('/complete'));

test.describe('개운 미션 상세 → 실천 기록', () => {
  test('다시 뽑기는 확인한 뒤에 새 미션으로 바뀌고, 횟수를 다 쓰면 언제 다시 생기는지 알린다', async ({
    page,
  }) => {
    await page.goto('/missions/1');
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

  test('다음을 누르면 기록 화면으로 가고, 뒤로 가기는 미션으로, 닫기는 홈으로 간다', async ({
    page,
  }) => {
    await page.goto('/missions/1');
    await page.getByRole('button', { name: '다음' }).click();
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
    await page.goto('/missions/1');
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
    await page.goto('/missions/1');
    await page.getByRole('button', { name: '다음' }).click();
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
    await page.addInitScript(() => {
      const finishRecord = new Promise<void>((resolve) => {
        window.addEventListener('finish-record', () => resolve(), { once: true });
      });
      const fetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const response = await fetch(input, init);
        if (typeof input === 'string' && input.endsWith('/complete') && init?.method === 'POST') {
          await finishRecord;
        }
        return response;
      };
    });
    await page.goto('/missions/1');
    await page.getByRole('button', { name: '다음' }).click();
    const request = recordRequest(page);
    await page.getByRole('button', { name: '기록 안하기' }).click();
    await request;
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/missions\/1$/);

    await page.evaluate(() => window.dispatchEvent(new Event('finish-record')));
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
    await page.addInitScript(() => {
      const originalFetch = window.fetch.bind(window);
      let fail = true;
      window.fetch = async (input, init) => {
        const url =
          typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        if (
          new URL(url, window.location.origin).pathname.endsWith('/daily-missions/1/complete') &&
          fail
        ) {
          fail = false;
          return Response.json(
            { code: 'SERVER_ERROR', message: '완료에 실패했어요' },
            { status: 500 },
          );
        }
        return originalFetch(input, init);
      };
    });
    await page.goto('/missions/1/record');
    const memo = page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' });
    await memo.fill('오늘 실천했어요');
    await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
    await expect(page.getByText('미션 완료를 저장하지 못했어요. 다시 시도해주세요')).toBeVisible();
    await expect(memo).toHaveValue('오늘 실천했어요');
    await expect(page).toHaveURL(/\/missions\/1\/record$/);
    await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
    await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
  });

  test('지난 미션 주소로 들어오면 오늘의 미션으로 바꿔 보여준다', async ({ page }) => {
    await page.goto('/missions/999');
    await expect(page).toHaveURL(/\/missions\/1$/);
    await expect(page.getByRole('heading', { name: /책상 위에 초록색 물건/ })).toBeVisible();
    await expect(page.getByRole('button', { name: '뒤로 가기' })).toBeVisible();
  });
});

test('미션을 기록하고 쌓은 돌을 누르면 수행한 개운법과 기록이 보인다', async ({ page }) => {
  await page.addInitScript(() => {
    const originalFetch = window.fetch.bind(window);
    let received = false;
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
      type: 'MISSION',
      status: 'RECEIVED',
      element: 'WOOD',
      stoneDate: '2026-01-01',
    };
    const daily = {
      id: 5,
      name: '책상에 초록 물건 하나 두기',
      missionDate: '2026-01-01',
      status: 'ASSIGNED',
      drawNo: 1,
      remainingRedraws: 1,
      element: 'WOOD',
      description: '설명',
      durationMinutes: 1,
      recommendedTime: 'MORNING',
      illustrationUrl: null,
      sajuReason: '사주 이유',
      wishReason: '소원 이유',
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
          data: { date: stone.stoneDate, name: daily.name, record },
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
              name: daily.name,
              missionDate: daily.missionDate,
              status: received ? 'COMPLETED' : 'ASSIGNED',
            },
            stackedStones: stacked ? [foundation, { ...stone, status: 'STACKED' }] : [foundation],
            receivedStones: received && !stacked ? [stone] : [],
            stackedStoneCount: stacked ? 2 : 1,
          },
        });
      return Response.json({}, { status: 404 });
    };
  });
  await page.goto('/home');
  await page.getByRole('button', { name: /상세 보기/ }).click();
  await expect(page).toHaveURL(/\/missions\/5$/);
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '오늘의 실천을 남겨볼까요?' }).fill('오늘 실천했어요');
  await page.getByRole('button', { name: '기록하고 행운돌 받기' }).click();
  await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=2$/);
  await page.getByRole('button', { name: '돌을 끌어 올려 쌓기' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/home\?stacked=1$/);
  await expect(page.getByText('6cm')).toBeVisible();
  await expect(page.getByText('내일의 개운 법')).toBeVisible();
  await page.getByRole('button', { name: '2번째 돌 기록' }).click();
  const detail = page.getByRole('region', { name: '돌 기록' });
  await expect(detail.getByText('책상에 초록 물건 하나 두기')).toBeVisible();
  await expect(detail.getByText('오늘 실천했어요')).toBeVisible();
  await expect(detail.getByText('26년 1월 1일')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(page.getByText('내일의 개운 법')).toBeVisible();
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

test('조정된 돌탑 위치에서 돌을 끌어 올려 쌓을 수 있다', async ({ page }) => {
  await page.addInitScript(() => {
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
      type: 'MISSION',
      status: 'RECEIVED',
      element: 'WOOD',
      stoneDate: '2026-01-01',
    };
    window.fetch = async (input, init) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const requestUrl = new URL(url, window.location.origin);
      if (requestUrl.searchParams.has('_rsc')) return originalFetch(input, init);
      const path = requestUrl.pathname.replace(/^\/api(?=\/)/, '');
      if (path === '/stones/2/stack') {
        stacked = true;
        return Response.json({ status: 200, data: { ...stone, status: 'STACKED' } });
      }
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
            dailyMission: { id: 5, name: '미션', missionDate: '2026-01-01', status: 'COMPLETED' },
            stackedStones: stacked ? [foundation, { ...stone, status: 'STACKED' }] : [foundation],
            receivedStones: stacked ? [] : [stone],
            stackedStoneCount: stacked ? 2 : 1,
          },
        });
      if (path === '/fortunes/today')
        return Response.json({ status: 200, data: { headline: '오늘' } });
      if (path === '/daily-missions/today')
        return Response.json({ status: 200, data: { id: 5, element: 'WOOD' } });
      return originalFetch(input, init);
    };
  });
  await page.setViewportSize({ width: 402, height: 874 });
  await page.goto('/towers/1/lift');
  const draggable = page.getByRole('button', { name: '돌을 끌어 올려 쌓기' });
  const target = page.getByRole('img', { name: '1번째 돌' });
  await expect(draggable).toBeVisible();
  const stone = await draggable.locator('div').first().boundingBox();
  const tower = await target.boundingBox();
  expect(stone).not.toBeNull();
  expect(tower).not.toBeNull();
  if (!stone || !tower) return;
  const x = stone.x + stone.width / 2;
  const y = stone.y + stone.height / 2;
  const targetX = tower.x + tower.width / 2;
  const targetY = tower.y - stone.height / 2 + 12; // 주춧돌 위 겹침 (STONE_OVERLAP.FOUNDATION)
  const arrow = page.getByTestId('lift-arrow');
  const hint = page.getByText('끌어 올리기', { exact: true });
  const arrowBefore = await arrow.boundingBox();
  const hintBefore = await hint.boundingBox();
  expect(arrowBefore).not.toBeNull();
  expect(hintBefore).not.toBeNull();
  if (!arrowBefore || !hintBefore) return;
  await expect(draggable.locator('img')).toHaveAttribute('src', '/images/stone/mission.webp');
  await expect(page.getByText(/\d+cm/)).toHaveCount(0);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(targetX, targetY - 30, { steps: 20 });
  await expect
    .poll(async () => {
      const moved = await draggable.locator('div').first().boundingBox();
      return moved ? moved.y + moved.height / 2 : 0;
    })
    .toBeLessThan(targetY - 20);
  const arrowAfter = await arrow.boundingBox();
  const hintAfter = await hint.boundingBox();
  expect(arrowAfter?.y).toBeCloseTo(arrowBefore.y, 0);
  expect(hintAfter?.y).toBeCloseTo(hintBefore.y, 0);
  await page.mouse.up();
  await expect(page).toHaveURL(/\/home\?stacked=1$/);
  await expect(page.getByRole('img', { name: '2번째 돌' }).locator('img')).toHaveAttribute(
    'src',
    '/images/stone/mission.webp',
  );
  await expect(page.getByText('6cm')).toBeVisible();
  const placed = await page.getByRole('img', { name: '2번째 돌' }).boundingBox();
  expect(placed?.y).toBeCloseTo(targetY - stone.height / 2 + 24, 0);
});

test('홈에서 개운법 제목을 눌러도 미션을 연다', async ({ page }) => {
  await page.goto('/home');
  const title = await page.getByText(/책상 위에 초록색 물건/).boundingBox();
  expect(title).not.toBeNull();
  await page.mouse.click(title!.x + 4, title!.y + title!.height / 2);
  await expect(page).toHaveURL(/\/missions\/1$/);
});

async function pauseRequest(page: Page, suffix: string) {
  await page.evaluate((suffix) => {
    const fetch = window.fetch.bind(window);
    const ready = new Promise((resolve) =>
      window.addEventListener('resume-request', resolve, { once: true }),
    );
    window.fetch = async (input, init) => {
      if (String(input).endsWith(suffix)) await ready;
      return fetch(input, init);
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
  await page.evaluate(() => {
    const original = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (!String(input).endsWith('/complete')) return original(input, init);
      window.fetch = original;
      return Promise.resolve(Response.json({ code: 'SERVER_ERROR' }, { status: 500 }));
    };
  });
  await complete.click();
  await expect(page.getByText('미션 완료를 저장하지 못했어요. 다시 시도해주세요')).toBeVisible();
  await expect(page).toHaveURL(/\/home$/);
  await complete.click();
  await expect(page).toHaveURL(/\/towers\/1\/lift\?stone=101$/);
});

test('기록 직후 홈을 다시 읽는 중에는 돌이 없다는 안내가 나오지 않는다', async ({ page }) => {
  await page.goto('/home');
  await page.getByRole('button', { name: /상세 보기/ }).click();
  await page.getByRole('button', { name: '다음' }).click();
  const resumeHome = await pauseRequest(page, '/api/home');
  const home = page.waitForURL(/\/lift\?stone=/);
  await page.getByRole('button', { name: '기록 안하기' }).click();
  await home;
  await expect(page.getByText('쌓을 돌이 없어요')).toHaveCount(0);
  await expect(page.getByRole('button', { name: '돌을 끌어 올려 쌓기' })).toBeVisible();
  await resumeHome();
});

test('기록을 저장하는 중 닫으면 홈에 머물고 받은 돌은 직접 쌓을 수 있다', async ({ page }) => {
  await page.goto('/missions/1/record');
  const finishSave = await pauseRequest(page, '/complete');
  await page.getByRole('button', { name: '기록 안하기' }).click();
  await page.getByRole('link', { name: '기록 그만두기' }).click();
  await page.waitForURL(/later=1/);
  await finishSave();
  const resume = page.getByRole('button', { name: '받은 돌 쌓기' });
  await expect(resume).toBeVisible();
  await expect(page).toHaveURL(/\/home\?later=1$/);
  await resume.click();
  await expect(page.getByRole('button', { name: '돌을 끌어 올려 쌓기' })).toBeVisible();
});
