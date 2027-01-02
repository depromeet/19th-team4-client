import { expect, type Page, test } from '@playwright/test';

/** 버튼은 키보드로 누른다. (개발 서버에서는 화면 아래 개발 도구가 버튼을 가린다) */
const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).press('Enter');

function mockLogin(page: Page, loggedIn: boolean) {
  return page.addInitScript((loggedIn) => {
    const fetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (input !== '/api/me/onboarding') return fetch(input, init);
      return Promise.resolve(
        loggedIn
          ? Response.json({ data: { hasSajuProfile: false, hasActiveWish: false } })
          : Response.json({ code: 'MISSING_ACCESS_TOKEN' }, { status: 401 }),
      );
    };
  }, loggedIn);
}

async function answerUntilBirthTime(page: Page) {
  await press(page, '직장·취업');
  await expect(page).toHaveURL(/step=situation$/);
  await press(page, '구직 중이에요');
  await expect(page).toHaveURL(/step=detail$/);
  const detail = page.getByRole('textbox', { name: '고민' });
  await detail.fill('면접에서 자꾸 떨어져요');
  await detail.press('Enter');

  await expect(page).toHaveURL(/step=name$/);
  const name = page.getByRole('textbox', { name: '이름' });
  await name.fill('김돌탑');
  await page.getByRole('radio', { name: '여성' }).click();
  await name.press('Enter');

  await expect(page).toHaveURL(/step=birth-date$/);
  const next = page.getByRole('button', { name: '다음' });
  const date = page.getByRole('textbox', { name: '생년월일' });
  await expect(next).toHaveCount(0);
  await date.fill('19990230');
  await expect(date).toHaveValue('1999.02.30');
  await expect(page.getByText('존재하지 않는 날짜예요')).toBeVisible();
  await expect(next).toBeDisabled();
  // 가운데(02월의 2)를 고쳐도 커서가 끝으로 밀리지 않는다.
  await date.evaluate((input: HTMLInputElement) => input.setSelectionRange(7, 7));
  await date.press('Backspace');
  await date.press('3');
  await expect(date).toHaveValue('1999.03.30');
  await date.press('Backspace');
  await date.press('2');
  await date.evaluate((input: HTMLInputElement) => input.setSelectionRange(10, 10));
  await date.press('Backspace');
  await date.press('Backspace');
  await date.pressSequentially('28');
  await expect(date).toHaveValue('1999.02.28');
  await press(page, '다음');
  await expect(page).toHaveURL(/step=birth-time$/);
}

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
  await expect(page).toHaveURL('/onboarding');
  await expect(page.getByRole('heading', { name: /지금 어떤 이야기가/ })).toBeVisible();
});

test('로그인한 사용자가 약관에 동의하면 작성한 정보로 바로 사주 분석을 요청한다', async ({
  page,
}) => {
  await mockLogin(page, true);
  await page.goto('/');
  await page.getByRole('link', { name: '처음 왔어요' }).press('Enter');
  await expect(page).toHaveURL(/\/onboarding$/);
  await answerUntilBirthTime(page);

  const time = page.getByRole('textbox', { name: '태어난 시간' });
  await time.fill('2530');
  await expect(time).toHaveValue('25:30');
  await expect(page.getByText('00:00부터 23:59 사이로 입력해주세요')).toBeVisible();
  await expect(page.getByRole('button', { name: '다음' })).toBeDisabled();
  await press(page, '태어난 시간 모름');

  const terms = page.getByRole('dialog', { name: /약관 동의가 필요해요/ });
  await expect(terms).toBeVisible();
  await expect(terms.getByRole('button', { name: '동의하기' })).toBeDisabled();
  await terms.getByRole('checkbox', { name: /전체 이용약관/ }).check();

  const request = page.waitForRequest(
    (req) => req.method() === 'POST' && new URL(req.url()).pathname === '/api/saju/analyses',
  );
  await press(page, '동의하기');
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

test('로그인 전이면 약관 전문을 보고 동의한 뒤 계정 시트를 연다', async ({ page }) => {
  await mockLogin(page, false);
  await page.goto('/onboarding');
  await answerUntilBirthTime(page);
  await page.getByRole('textbox', { name: '태어난 시간' }).fill('0930');
  await press(page, '다음');

  const terms = page.getByRole('dialog', { name: /약관 동의가 필요해요/ });
  await terms.getByRole('checkbox', { name: /전체 이용약관/ }).check();
  await terms.getByRole('checkbox', { name: /개인정보/ }).uncheck();
  await terms.getByRole('link', { name: /개인정보.*전문 보기/ }).press('Enter');
  await expect(page).toHaveURL(/\/terms\/privacy$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await press(page, '동의하기');

  await expect(terms.getByRole('checkbox', { name: /전체 이용약관/ })).toBeChecked();
  await press(page, '동의하기');
  const account = page.getByRole('dialog', { name: /계정을 선택해 주세요/ });
  await expect(account.getByRole('button', { name: '카카오로 시작하기' })).toBeVisible();

  // 닫으면 태어난 시간으로 돌아가고, 이미 동의했으므로 다음은 계정 시트로 바로 간다.
  await account.getByRole('button', { name: '닫기' }).click();
  await expect(page).toHaveURL(/step=birth-time$/);
  await press(page, '다음');
  await expect(account).toBeVisible();
  await expect(page).toHaveURL(/sheet=account$/);
});

test('새로고침해도 입력값과 단계를 유지하고, 뒤로 가면 이전 질문을 고칠 수 있다', async ({
  page,
}) => {
  await page.goto('/onboarding');
  await answerUntilBirthTime(page);
  await page.reload();
  await expect(page).toHaveURL(/step=birth-time$/);
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('textbox', { name: '생년월일' })).toHaveValue('1999.02.28');
  await page.getByRole('button', { name: '뒤로 가기' }).click();
  await expect(page.getByRole('textbox', { name: '이름' })).toHaveValue('김돌탑');
  await expect(page.getByRole('radio', { name: '여성' })).toBeChecked();
});

test('앞 질문을 비우고 직접 들어오면 첫 질문으로, 예전 약관 주소는 온보딩으로 보낸다', async ({
  page,
}) => {
  await page.goto('/onboarding?step=birth-date&sheet=terms');
  await expect(page).toHaveURL(/\/onboarding$/);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/terms');
  await expect(page).toHaveURL(/\/onboarding$/);
});

test('이미 계정이 있으면 환영 화면에서 로그인 시트를 연다', async ({ page }) => {
  await page.goto('/?sheet=login&loginError=kakao');
  const sheet = page.getByRole('dialog', { name: '기존 계정으로 로그인하기' });
  await expect(sheet.getByRole('alert')).toHaveText(/카카오 로그인에 실패했어요/);
  await expect(page).toHaveURL('/?sheet=login');
  await sheet.getByRole('button', { name: '닫기' }).click();
  await expect(page).toHaveURL('/');

  await press(page, '이미 계정이 있어요');
  await expect(sheet.getByRole('button', { name: '카카오로 시작하기' })).toBeVisible();
  await expect(page).toHaveURL('/?sheet=login');
  await page.goBack();
  await expect(sheet).toHaveCount(0);
});
