import { expect, test } from '@playwright/test';

test('홈에서 확인용 화면으로 이동할 수 있다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' })).toBeVisible();
  await expect(page.getByRole('link', { name: '사주 결과 (예시)' })).toBeVisible();
});

test('넓은 화면에서는 배경이 본문 좌우까지 이어지고 모바일은 기존 배경을 쓴다', async ({
  page,
  isMobile,
}) => {
  const width = isMobile ? 402 : 1440;
  await page.setViewportSize({ width, height: 874 });
  await page.goto('/');

  const bloom = page.locator('[data-shell-bloom="peach"]');
  await expect(bloom).toHaveCSS('width', `${width}px`);
  await expect(bloom).toHaveCSS('background-image', isMobile ? /peach\.svg/ : /radial-gradient/);
  await expect(page.getByRole('navigation')).toHaveCSS('width', isMobile ? '354px' : '432px');
});
