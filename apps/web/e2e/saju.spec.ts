import { expect, test } from '@playwright/test';

test.describe('사주 분석 → 결과', () => {
  test('분석 단계를 보여준 뒤 결과로 바뀌고, 뒤로 가면 로딩이 아닌 이전 화면으로 간다', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' }).click();

    await expect(page).toHaveURL(/\/saju\/analyzing\?topic=career/);
    await expect(page.getByRole('heading', { name: /하늘님의 돌을\s*읽고 있어요/ })).toBeVisible();
    await expect(
      page.getByRole('listitem').filter({ hasText: '취업운 먼저 살펴보기' }),
    ).toBeVisible();

    await expect(page).toHaveURL(/\/saju\/reading-new-[\w-]+$/, { timeout: 15_000 });
    await expect(
      page.getByRole('heading', { name: '조용히 오래 준비하는 물의 돌이에요' }),
    ).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
  });

  test('분석 중에 새로고침해도 새로 만들지 않고 같은 분석을 이어서 기다린다', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' }).click();
    await expect(page).toHaveURL(/reading=reading-new-/);
    const readingId = new URL(page.url()).searchParams.get('reading')!;

    await page.reload();
    await expect(page).toHaveURL((url) => url.pathname === `/saju/${readingId}`, {
      timeout: 15_000,
    });
  });

  test('한 번 분석한 뒤 다시 분석하면 새 결과로 간다', async ({ page }) => {
    await page.goto('/');
    const analyze = page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' });
    await analyze.click();
    await expect(page).toHaveURL(/\/saju\/reading-new-[\w-]+$/, { timeout: 15_000 });
    const first = new URL(page.url()).pathname;

    await page.goBack();
    await analyze.click();
    await expect(page).toHaveURL(/\/saju\/reading-new-[\w-]+$/, { timeout: 15_000 });
    const second = new URL(page.url()).pathname;
    expect(second).not.toBe(first);
  });

  test('프로필 없이 로딩에 들어오면 정보 입력을 안내한다', async ({ page }) => {
    await page.goto('/saju/analyzing?topic=love');
    await expect(page.getByText('먼저 정보를 알려주세요')).toBeVisible();
    await expect(page.getByRole('link', { name: '정보 입력하러 가기' })).toHaveAttribute(
      'href',
      '/terms',
    );
  });

  test('소원 빌러 가기 바는 첫 화면을 지나면 나타나고, 누르면 돌탑 소개로 간다', async ({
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

  test('장 끝에서 한 번 더 내리면 다음 장의 처음으로 넘어간다', async ({ page, isMobile }) => {
    test.skip(isMobile, '모바일 WebKit 은 마우스 휠을 지원하지 않는다');
    await page.goto('/saju/reading-1');
    const chapter = page.locator('[data-section]').nth(1);
    await expect(chapter).toBeAttached();
    const chapterTop = await chapter.evaluate((el) => el.getBoundingClientRect().top + scrollY);

    await page.mouse.move(200, 400);
    // 첫 장 안에서 끝까지 내린 뒤, 끝에서 새로 밀면 다음 장으로 넘어간다.
    await page.mouse.wheel(0, 2000);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(chapterTop);
    await page.waitForTimeout(300);
    await page.mouse.wheel(0, 100);
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(Math.round(chapterTop));
  });

  test('스크롤이 복원되어 마지막 안내에 놓인 것만으로는 넘어가지 않는다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    await expect(page.locator('[data-section]').nth(1)).toBeAttached();
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(1_000);
    await expect(page).toHaveURL(/\/saju\/reading-1$/);
  });

  test('마지막 안내에 닿으면 카운트다운 뒤 돌탑 소개로 넘어간다', async ({ page }) => {
    await page.goto('/saju/reading-1');
    await expect(page.locator('[data-section]').nth(1)).toBeAttached();
    const countdown = page.getByText(/초 뒤에 소원을 빌러가요/);
    // 마지막 안내에 닿을 때까지 한 장씩 넘긴다. 닿으면 더 누르지 않는다.
    await expect
      .poll(
        async () => {
          if (await countdown.isVisible()) return true;
          await page.keyboard.press('PageDown');
          await page.waitForTimeout(900);
          return countdown.isVisible();
        },
        { timeout: 30_000 },
      )
      .toBe(true);
    await expect(page).toHaveURL(/\/towers\/new\?reading=reading-1$/, { timeout: 10_000 });
  });

  test('없는 결과는 오류를 알리고 다시 시도 버튼을 보여준다', async ({ page }) => {
    await page.goto('/saju/reading-unknown');
    await expect(page.getByRole('alert').filter({ hasText: '불러오지 못했어요' })).toContainText(
      '사주 분석을 찾을 수 없어요.',
    );
    await expect(page.getByRole('button', { name: '다시 시도' })).toBeVisible();
  });
});
