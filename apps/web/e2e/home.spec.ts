import { expect, test } from '@playwright/test';

test('홈 화면에 확인용 화면 링크가 보인다', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByText('사주 앱 메인 화면')).toBeVisible();
  await expect(page.getByRole('link', { name: '공통 컴포넌트 Mock' })).toBeVisible();
});
