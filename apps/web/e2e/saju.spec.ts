import { expect, type Page, test } from '@playwright/test';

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
      page.getByRole('heading', { name: '조용히 오래 준비하는 물의 돌이에요' }),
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

  test('소원 빌러 가기 바는 첫 화면을 지나면 나타나고, 누르면 소원 입력으로 간다', async ({
    page,
  }) => {
    await page.goto('/saju/reading-1');
    const bar = page.getByTestId('floating-wish-bar');
    await expect(bar).toHaveAttribute('inert');
    await page
      .locator('[data-section]')
      .nth(1)
      .evaluate((el) => el.scrollIntoView());
    await expect(bar).not.toHaveAttribute('inert');
    await bar.getByRole('link', { name: '소원 빌러 가기' }).click();
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);
  });

  test('앵커로 첫 장에 가고, 마지막 장에 머물면 3초 뒤 돌탑으로 간다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    await page.getByRole('link', { name: '내려서 하나씩 확인해 보세요' }).click();
    await expect(page.locator('[data-section-dot="0"]')).toHaveAttribute('data-active');

    const invitation = page.getByRole('region', { name: '이제, 소원을 빌 차례예요' });
    await invitation.scrollIntoViewIfNeeded();
    await expect(page.locator('[data-section-dot="10"]')).toHaveAttribute('data-active');
    await expect(page.getByTestId('floating-wish-bar')).toHaveAttribute('inert');
    await expect(
      page.getByRole('status').filter({ hasText: '3초 뒤에 소원을 빌러가요' }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/);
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
