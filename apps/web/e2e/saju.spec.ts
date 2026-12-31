import { expect, type Page, test } from '@playwright/test';

import { signIn } from './session';

function savedRequestKey(page: Page) {
  return page.evaluate(() => JSON.parse(sessionStorage.getItem('flow-draft') ?? '{}').requestKey);
}

test.describe('사주 분석 → 결과', () => {
  test('분석 단계를 보여준 뒤 결과로 바뀌고, 뒤로 가면 로딩이 아닌 이전 화면으로 간다', async ({
    page,
  }) => {
    await page.goto('/debug');
    await page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' }).click();

    await expect(page).toHaveURL(/\/saju\/analyzing\?topic=career/);
    await expect(
      page.getByRole('heading', { name: /하늘님의 사주를\s*읽고 있어요/ }),
    ).toBeVisible();
    await expect(
      page.getByRole('listitem').filter({ hasText: '취업운 먼저 살펴보기' }),
    ).toBeVisible();

    await expect(page).toHaveURL(/\/saju\/result$/, { timeout: 15_000 });
    await expect(
      page.getByRole('heading', { name: /흙 속에 묻힌\s*하얀 보석이에요/ }),
    ).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/debug$/);
  });

  test('분석 접수 전에 새로고침하면 같은 키로 접수하고 결과를 기다린다', async ({ page }) => {
    await page.addInitScript(() => {
      const fetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        if (
          input === '/api/saju/analyses' &&
          init?.method === 'POST' &&
          !sessionStorage.getItem('paused-analysis')
        ) {
          sessionStorage.setItem('paused-analysis', 'true');
          return new Promise<Response>(() => {});
        }
        return fetch(input, init);
      };
    });
    await page.goto('/debug');
    await page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' }).click();
    await expect.poll(() => savedRequestKey(page)).toMatch(/^[0-9a-f-]{36}$/);
    const requestKey = await savedRequestKey(page);
    await expect
      .poll(() => page.evaluate(() => sessionStorage.getItem('paused-analysis')))
      .toBe('true');
    expect(page.url()).not.toContain(requestKey);
    await page.reload();
    await expect(page).toHaveURL(/\/saju\/result$/, { timeout: 15_000 });
    expect(await savedRequestKey(page)).toBe(requestKey);
  });

  test('한 번 분석한 뒤 다시 분석하면 새 결과로 간다', async ({ page }) => {
    await page.goto('/debug');
    const analyze = page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' });
    await analyze.click();
    await expect(page).toHaveURL(/\/saju\/result$/, { timeout: 15_000 });
    const first = await savedRequestKey(page);

    await page.goBack();
    await analyze.click();
    await expect(page).toHaveURL(/\/saju\/result$/, { timeout: 15_000 });
    const second = await savedRequestKey(page);
    expect(second).not.toBe(first);
  });

  test('프로필 없이 로딩에 들어오면 정보 입력을 안내한다', async ({ page }) => {
    await page.goto('/saju/analyzing?topic=love');
    await expect(page.getByText('먼저 정보를 알려주세요')).toBeVisible();
    await expect(page.getByRole('link', { name: '정보 입력하러 가기' })).toHaveAttribute(
      'href',
      '/onboarding',
    );
  });

  test('첫 화면에서 시작해 한 장씩 넘기고, 목차로 마지막 장에 가서 돌탑을 쌓으러 간다', async ({
    page,
  }) => {
    // 2027년을 「내년」으로 부르는 때로 고정한다.
    await page.clock.setFixedTime(new Date('2026-12-01T00:00:00+09:00'));
    await page.goto('/saju/reading-1');
    await page.getByRole('button', { name: '내 사주 풀이 보기' }).click();
    const position = page.getByRole('status').filter({ hasText: '13장 중' });
    await expect(position).toHaveText('13장 중 1번째, 한눈에 보기');

    const next = page.getByRole('button', { name: '다음' });
    await next.click();
    await expect(position).toHaveText('13장 중 2번째, 올해');
    await expect(
      page.getByRole('heading', { name: '올해, 계속 평가받는 기분이었죠' }),
    ).toBeVisible();

    await page.getByRole('button', { name: '올해' }).click();
    await expect(next).toBeHidden();
    const contents = page.getByRole('navigation', { name: '목차' });
    await expect(contents.getByRole('button')).toHaveText([
      '한눈에 보기',
      '올해',
      '내년',
      '취업운',
      '나에 대한 해석',
      '나의 기운',
      '개운법',
      '소원',
    ]);
    await contents.getByRole('button', { name: '소원' }).click();
    await expect(position).toHaveText('13장 중 13번째, 소원');
    await expect(next).toBeHidden();
    await page.getByRole('link', { name: '내 돌탑 쌓으러 가기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);
  });

  test('키보드로 앞뒤 화면을 오간다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    await page.getByRole('button', { name: '내 사주 풀이 보기' }).click();
    const position = page.getByRole('status').filter({ hasText: '13장 중' });
    await page.keyboard.press('ArrowDown');
    await expect(position).toContainText('2번째');
    // 넘긴 화면의 글자는 어긋나지 않고 제자리에 놓인다.
    await expect
      .poll(() =>
        page.locator('section[data-on]').evaluate((card) => {
          const top = card.getBoundingClientRect().top;
          return [...card.children].map((child) =>
            Math.abs(
              Math.round(
                child.getBoundingClientRect().top - top - (child as HTMLElement).offsetTop,
              ),
            ),
          );
        }),
      )
      .toEqual([0, 0, 0]);
    // 넘기는 동안에는 다음 입력을 받지 않는다.
    await expect(async () => {
      await page.keyboard.press('ArrowUp');
      await expect(position).toContainText('1번째', { timeout: 500 });
    }).toPass();
  });

  test('시작 버튼을 빠르게 두 번 눌러도 첫 장을 건너뛰지 않는다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    await page.getByRole('button', { name: '내 사주 풀이 보기' }).dblclick();
    // 잘못 넘어갔다면 이 시간 안에 두 번째 장이 된다.
    await page.waitForTimeout(1_200);
    await expect(page.getByRole('status').filter({ hasText: '13장 중' })).toContainText('1번째');
  });

  test('Esc 로 목차를 닫는다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    await page.getByRole('button', { name: '내 사주 풀이 보기' }).click();
    const contentsButton = page.locator('button[aria-expanded]', { hasText: '한눈에 보기' });
    await contentsButton.click();
    await expect(page.getByRole('navigation', { name: '목차' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(contentsButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('서버가 아직 보내지 않는 값은 필드 이름을 보여준다', async ({ page }) => {
    await page.goto('/saju/reading-legacy');
    await expect(page.getByRole('heading', { name: 'screens.intro.title' })).toBeVisible();
    await page.getByRole('button', { name: '내 사주 풀이 보기' }).click();
    await expect(page.getByText('calculation.targetYear.bestMonths')).toBeVisible();
  });

  test('다시 보는 결과는 닫을 수 있고 홈으로, 공유받은 결과는 내 사주로 이어진다', async ({
    page,
    context,
  }) => {
    const openLast = async () => {
      await page.getByRole('button', { name: '내 사주 풀이 보기' }).click();
      await page.getByRole('button', { name: '한눈에 보기' }).click();
      await page
        .getByRole('navigation', { name: '목차' })
        .getByRole('button', { name: '소원' })
        .click();
    };
    await signIn({ context });
    await page.goto('/saju/me');
    await openLast();
    await expect(page.getByRole('link', { name: '홈으로 가기' })).toHaveAttribute('href', '/');
    // 처음 들어온 화면이라 돌아갈 기록이 없으면 마이페이지로 간다.
    await page.getByRole('button', { name: '결과 닫기' }).click();
    await expect(page).toHaveURL(/\/my$/);

    await page.goto('/saju/reading-shared');
    await openLast();
    await expect(page.getByRole('link', { name: '내 사주도 보러 가기' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  test('마이페이지에서 연 결과를 닫으면 뒤로 가도 결과로 돌아오지 않는다', async ({
    page,
    context,
  }) => {
    await signIn({ context });
    await page.goto('/home');
    await page.goto('/my');
    await page.getByRole('link', { name: '내 사주 풀이 다시 보기' }).click();
    await expect(page).toHaveURL(/\/saju\/me$/);
    await page.getByRole('button', { name: '결과 닫기' }).click();
    await expect(page).toHaveURL(/\/my$/);
    await page.getByRole('button', { name: '뒤로 가기' }).click();
    await expect(page).toHaveURL(/\/home$/);
  });

  test('없는 결과는 오류를 알리고 다시 시도 버튼을 보여준다', async ({ page }) => {
    await page.goto('/saju/reading-unknown');
    await expect(page.getByRole('alert').filter({ hasText: '잠시 문제가 생겼어요' })).toContainText(
      '돌을 읽는 중에 오류가 났어요.',
    );
    await expect(page.getByRole('button', { name: '다시 시도' })).toBeVisible();
  });

  test('분석에 실패한 예시 결과는 [다시 시도]로 다시 조회한다', async ({ page }) => {
    await page.goto('/saju/reading-failed');
    await expect(page.getByRole('alert').filter({ hasText: '잠시 문제가 생겼어요' })).toBeVisible();
    await expect(page.getByRole('link', { name: '결과 닫기' })).toBeVisible();
    const refetched = page.waitForRequest(
      (req) => new URL(req.url()).pathname === '/api/saju/analyses/reading-failed',
    );
    await page.getByRole('button', { name: '다시 시도' }).click();
    await refetched;
    await expect(page).toHaveURL(/\/saju\/reading-failed$/);
  });
});
