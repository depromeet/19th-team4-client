import { expect, test } from '@playwright/test';

test('로그인 후 소원이 없으면 랜딩에서 홈을 거쳐 온보딩을 진행한다', async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([
    { name: 'moun-access', value: 'access', httpOnly: true, url: new URL('/', baseURL).href },
  ]);
  await page.addInitScript(() => {
    const fetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (input === '/api/home')
        return Promise.resolve(Response.json({ code: 'WISH_NOT_FOUND' }, { status: 404 }));
      if (input === '/api/fortunes/today') return Promise.resolve(Response.json({ data: {} }));
      return fetch(input, init);
    };
  });

  const response = await page.goto('/');
  expect(response?.url()).toBe(new URL('/home', baseURL).href);
  await expect(page).toHaveURL('/terms');
  await page.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await expect(page.getByRole('radiogroup', { name: '고민 분야' })).toBeVisible();
  await expect(page).toHaveURL('/onboarding');
});

test('온보딩에서 작성한 정보와 고민 분야로 사주 분석을 요청한다', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: '카카오 로그인' })).toBeVisible();
  await page.getByRole('link', { name: '사주 확인하기' }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await page.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  await expect(page).toHaveURL(/\/onboarding$/);

  // 방향키로 고르는 동안에는 넘어가지 않고, 다음 버튼으로 넘어간다
  const next = page.getByRole('button', { name: '다음' });
  await expect(next).toBeDisabled();
  const love = page.getByRole('radio', { name: /연애·인연/ });
  await love.focus();
  await love.press('ArrowRight');
  await expect(page.getByRole('radio', { name: /직장·취업/ })).toBeChecked();
  await next.click();

  const name = page.getByRole('textbox', { name: '이름' });
  await expect(name).toBeFocused();
  await name.fill('김돌탑');
  await expect(next).toBeDisabled();
  await page.getByRole('radio', { name: '여자' }).click();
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
  const unknown = page.getByRole('checkbox', { name: '시간 모름' });
  await unknown.check();
  await expect(time).toBeDisabled();
  await unknown.uncheck();
  await expect(time).toHaveValue('25:30');
  await unknown.check();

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
  await page.goto('/terms');
  await page.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await page.getByRole('button', { name: '다음' }).click();
  // 고민을 누르면 바로 다음 질문으로 넘어간다
  await page.getByRole('radio', { name: /재물/ }).click();
  await expect(page).toHaveURL(/\/onboarding\?step=name$/);
  await page.getByRole('textbox', { name: '이름' }).fill('김돌탑');
  await page.getByRole('radio', { name: '여자' }).click();
  await page.getByRole('button', { name: '다음' }).click();
  await page.getByRole('textbox', { name: '생년월일' }).fill('19990228');
  await expect(page).toHaveURL(/\/onboarding\?step=birth-date$/);

  await page.reload();
  await expect(page).toHaveURL(/\/onboarding\?step=birth-date$/);
  await expect(page.getByRole('textbox', { name: '생년월일' })).toHaveValue('1999.02.28');
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('textbox', { name: '이름' })).toHaveValue('김돌탑');
  await expect(page.getByRole('radio', { name: '여자' })).toBeChecked();
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('radio', { name: /재물/ })).toBeChecked();
});

test('미동의 상태에서 정보 입력으로 직접 들어오면 약관 동의 화면으로 돌아간다', async ({
  page,
}) => {
  await page.goto('/onboarding?step=birth-date');
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole('button', { name: '다음' })).toBeDisabled();
});

test('약관 주소에서 바로 동의할 수 있다', async ({ page }) => {
  await page.goto('/terms');
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole('checkbox', { name: /전체 이용약관/ })).toBeVisible();
});
