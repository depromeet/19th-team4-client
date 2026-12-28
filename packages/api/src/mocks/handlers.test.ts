import { setupServer } from 'msw/node';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '../http';
import {
  createMissionRecord,
  createSajuReading,
  getMe,
  getMission,
  logout,
  listWishSuggestions,
  getSajuReading,
  rerollMission,
  updateNotificationSettings,
  getHealth,
} from '../index';
import type { SajuAnalysisRequest } from '../server/__generated__/model';
import { handlers, MOCK_ANALYSIS_MS, MOCK_IDS, resetMockState } from './handlers';

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => resetMockState());
afterAll(() => server.close());

const profile = {
  gender: 'MALE',
  birth: { date: '2000-02-02', time: null, calendar: 'SOLAR' },
} as const;

describe('사주 분석 목', () => {
  it('분석 중이다가 시간이 지나면 요청한 이름으로 결과를 준다', async () => {
    const { id } = await createSajuReading({ ...profile, name: '바다', topic: 'LOVE' });
    expect((await getSajuReading(id)).status).toBe('ANALYZING');

    const now = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(now + MOCK_ANALYSIS_MS);
    const reading = await getSajuReading(id);
    vi.restoreAllMocks();
    expect(reading).toMatchObject({ status: 'COMPLETED', name: '바다', topic: 'LOVE' });
    expect(reading.result?.nature.title).toContain('바다님');
  });

  it('이름에 특수문자가 있어도 결과를 만든다', async () => {
    const { id } = await createSajuReading({ ...profile, name: '"$&\\', topic: null });
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MOCK_ANALYSIS_MS);
    const reading = await getSajuReading(id);
    vi.restoreAllMocks();
    expect(reading.result?.nature.title).toContain('"$&\\님');
    expect(reading.topic).toBeNull();
  });

  it('예시가 아닌 모르는 분석은 404 Problem 으로 응답한다', async () => {
    expect((await getSajuReading(MOCK_IDS.reading)).status).toBe('COMPLETED');
    await expect(getSajuReading('reading-unknown')).rejects.toMatchObject({
      status: 404,
      code: 'READING_NOT_FOUND',
    });
    await expect(getSajuReading('constructor')).rejects.toMatchObject({ status: 404 });
    await expect(getMission('toString')).rejects.toMatchObject({ status: 404 });
  });
});

describe('서버 사주 분석 목', () => {
  it('분석이 끝나면 요청한 이름으로 결과 본문을 준다', async () => {
    // 서버형 핸들러는 상대 경로라 기준 주소가 있어야 맞춰진다.
    vi.stubGlobal('location', { href: 'http://localhost/' });
    const requestKey = '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f';
    await fetch('http://localhost/api/saju/analyses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestKey,
        name: '민지',
        gender: 'FEMALE',
        birthDate: '2001-01-18',
        calendarType: 'SOLAR',
        concernCategory: 'CAREER',
      } satisfies SajuAnalysisRequest),
    });
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MOCK_ANALYSIS_MS);
    const body = await (await fetch(`http://localhost/api/saju/analyses/${requestKey}`)).text();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    expect(body).toContain('민지님');
    expect(body).not.toContain('하늘');
  });
});

describe('소원 추천 목', () => {
  it('끝난 분석에만 추천하고, 분석 중이거나 없는 분석은 거절한다', async () => {
    expect((await listWishSuggestions(MOCK_IDS.reading)).recommended).toHaveLength(3);
    const { id } = await createSajuReading({ ...profile, name: '바다', topic: null });
    await expect(listWishSuggestions(id)).rejects.toMatchObject({
      status: 409,
      code: 'READING_NOT_COMPLETED',
    });
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MOCK_ANALYSIS_MS);
    const suggestions = await listWishSuggestions(id);
    vi.restoreAllMocks();
    expect(suggestions.readingName).toBe('바다');
    await expect(listWishSuggestions('reading-unknown')).rejects.toMatchObject({ status: 404 });
  });
});

describe('개운 미션 목', () => {
  it('다시 뽑기는 남은 횟수만큼만 되고, 바뀐 미션의 이전 id 는 쓸 수 없다', async () => {
    const first = await getMission(MOCK_IDS.mission);
    const next = await rerollMission(first.id);
    expect(next.id).not.toBe(first.id);
    expect(next.rerollsRemaining).toBe(first.rerollsRemaining - 1);
    await expect(rerollMission(next.id)).rejects.toBeInstanceOf(ApiError);
    await expect(getMission(first.id)).rejects.toMatchObject({ status: 404 });
    await expect(createMissionRecord(first.id, { memo: null })).rejects.toMatchObject({
      status: 404,
    });
  });

  it('실천은 한 번만 기록하고, 50자를 넘는 메모는 거절한다', async () => {
    await expect(
      createMissionRecord(MOCK_IDS.mission, { memo: 'a'.repeat(51) }),
    ).rejects.toMatchObject({ status: 400 });
    const record = await createMissionRecord(MOCK_IDS.mission, { memo: null });
    expect(record).toMatchObject({ missionId: MOCK_IDS.mission, memo: null });
    expect((await getMission(MOCK_IDS.mission)).completed).toBe(true);
    await expect(createMissionRecord(MOCK_IDS.mission, { memo: null })).rejects.toMatchObject({
      status: 409,
    });
  });
});

describe('계정 목', () => {
  it('로그아웃하면 내 정보는 401, 탈퇴도 같다', async () => {
    expect((await getMe()).name).toBe('하늘');
    await logout();
    await expect(getMe()).rejects.toMatchObject({ status: 401 });
    await expect(getMission(MOCK_IDS.mission)).rejects.toMatchObject({ status: 401 });
    resetMockState();
    vi.stubGlobal('location', { href: 'http://localhost/' });
    try {
      const response = await fetch('http://localhost/api/me', { method: 'DELETE' });
      expect(response.status).toBe(204);
    } finally {
      vi.unstubAllGlobals();
    }
    await expect(getMe()).rejects.toMatchObject({ status: 401 });
  });
});

describe('알림 설정 목', () => {
  it('보낸 항목만 바꾸고 잘못된 값은 거절한다', async () => {
    expect(await updateNotificationSettings({ eveningRecord: false })).toEqual({
      morningFortune: true,
      eveningRecord: false,
    });
    await expect(
      updateNotificationSettings({ eveningRecord: 'no' } as never),
    ).rejects.toMatchObject({ status: 400 });
  });
});

describe('health 목', () => {
  it('서버 상태를 알려준다', async () => {
    expect(await getHealth()).toEqual({ status: 'UP' });
  });
});
