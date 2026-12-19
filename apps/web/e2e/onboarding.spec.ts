import { expect, test } from '@playwright/test';

test('온보딩에서 작성한 정보와 고민 분야로 사주 분석을 요청한다', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await page.getByRole('button', { name: '동의하기' }).click();
  await expect(page).toHaveURL(/\/onboarding$/);

  const name = page.getByRole('textbox', { name: '이름' });
  await name.fill('하늘');
  const clear = page.getByRole('button', { name: '이름 지우기' });
  await clear.focus();
  await expect(clear).toBeFocused();
  await clear.press('Enter');
  await expect(name).toBeFocused();
  await expect(name).toHaveValue('');
  await name.fill('김돌탑');
  await page.getByRole('radio', { name: '여자' }).click();

  const next = page.getByRole('button', { name: '다음' });
  await next.click();
  const date = page.getByRole('textbox', { name: '생년월일' });
  await date.fill('19990230');
  await expect(date).toHaveValue('1999.02.30');
  await expect(page.getByText('존재하지 않는 날짜예요')).toBeVisible();
  await expect(next).toBeDisabled();
  await date.fill('19990228');
  await next.click();

  const time = page.getByRole('textbox', { name: '태어난 시간' });
  await time.fill('2530');
  await expect(time).toHaveValue('25:30');
  await expect(next).toBeDisabled();
  await page.getByRole('checkbox', { name: '시간 모름' }).check();
  await expect(time).toBeDisabled();
  await next.click();

  const love = page.getByRole('radio', { name: /연애·인연/ });
  await love.focus();
  await love.press('ArrowRight');
  await expect(page.getByRole('radio', { name: /직장·취업/ })).toBeChecked();

  const request = page.waitForRequest(
    (req) => req.method() === 'POST' && new URL(req.url()).pathname === '/saju/analyses',
  );
  await next.click();
  expect((await request).postDataJSON()).toEqual({
    requestKey: expect.stringMatching(/^[0-9a-f-]{36}$/),
    name: '김돌탑',
    gender: 'FEMALE',
    birthDate: '1999-02-28',
    calendarType: 'SOLAR',
    birthTime: null,
    concernCategory: 'CAREER',
  });
  await expect(page).toHaveURL(/\/saju\/result$/, { timeout: 15_000 });
});

test('정보 입력 중에 새로고침해도 같은 단계에서 입력값을 이어서 쓴다', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await page.getByRole('button', { name: '동의하기' }).click();
  await page.getByRole('textbox', { name: '이름' }).fill('김돌탑');
  await page.getByRole('radio', { name: '여자' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '생년월일' }).fill('19990228');
  await expect(page).toHaveURL(/\/onboarding\?step=birth-date$/);

  await page.reload();
  await expect(page).toHaveURL(/\/onboarding\?step=birth-date$/);
  await expect(page.getByRole('textbox', { name: '생년월일' })).toHaveValue('1999.02.28');
  await expect(page.getByRole('textbox', { name: '이름' })).toHaveValue('김돌탑');
  await expect(page.getByRole('radio', { name: '여자' })).toBeChecked();
});

test('미동의 상태에서 정보 입력으로 직접 들어오면 약관 동의 화면으로 돌아간다', async ({
  page,
}) => {
  await page.goto('/onboarding?step=birth-date');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('button', { name: '동의하기' })).toBeDisabled();
});

test('기존 약관 주소는 루트의 약관 동의 화면으로 이동한다', async ({ page }) => {
  await page.goto('/terms');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('checkbox', { name: /전체 이용약관/ })).toBeVisible();
});
