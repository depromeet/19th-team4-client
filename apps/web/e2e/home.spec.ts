import { expect, test } from '@playwright/test';

test('홈에서 확인용 화면으로 이동할 수 있다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('button', { name: '사주 분석 시작 (예시 프로필)' })).toBeVisible();
  await expect(page.getByRole('link', { name: '사주 결과 (예시)' })).toBeVisible();
});
