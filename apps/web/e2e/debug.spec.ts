import { expect, test } from '@playwright/test';

test('디버깅 메뉴에서 확인용 화면으로 이동할 수 있다', async ({ page }) => {
  await page.goto('/debug');

  await expect(page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' })).toBeVisible();
  await expect(page.getByRole('link', { name: '사주 결과 (예시)' })).toBeVisible();
});

test('넓거나 긴 화면에서도 배경 SVG의 전체 구도를 유지한다', async ({ page }) => {
  await page.goto('/debug');

  const bloom = page.locator('[data-shell-bloom="peach"]');
  const artwork = bloom.locator(':scope > div');
  await expect(artwork).toHaveCSS('background-image', /peach(-light)?\.svg/);

  for (const { width, height } of [
    { width: 402, height: 874 },
    { width: 402, height: 1060 },
    { width: 1440, height: 760 },
  ]) {
    await page.setViewportSize({ width, height });

    await expect(bloom).toHaveCSS('width', `${width}px`);
    await expect(bloom).toHaveCSS('background-image', /radial-gradient/);
    await expect(page.getByRole('navigation')).toHaveCSS(
      'width',
      width === 402 ? '354px' : '432px',
    );
    const image = await artwork.boundingBox();
    const scale = Math.min(width / 402, height / 874);
    expect(image?.width).toBeCloseTo(402 * scale, 0);
    expect(image?.height).toBeCloseTo(874 * scale, 0);
  }
});
