import { setupServer } from 'msw/node';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '../http';
import {
  createMissionRecord,
  createSajuReading,
  deleteMe,
  getMe,
  getMission,
  logout,
  listWishSuggestions,
  getSajuReading,
  getSajuAnalysis,
  requestSajuAnalysis,
  rerollMission,
  updateNotificationSettings,
  getHealth,
} from '../index';
import { handlers, MOCK_ANALYSIS_MS, MOCK_IDS, resetMockState } from './handlers';

const server = setupServer(...handlers);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => resetMockState());
afterAll(() => server.close());

const profile = {
  gender: 'MALE',
  birth: { date: '2000-02-02', time: null, calendar: 'SOLAR' },
} as const;

const analysisRequest = {
  requestKey: '3f2b6a1e-8c4d-4b7a-9e2f-1a2b3c4d5e6f',
  name: '바다',
  gender: 'FEMALE',
  birthDate: '2001-01-18',
  calendarType: 'SOLAR',
  leapMonth: false,
  birthTime: null,
  concernCategory: 'WEALTH',
} as const;

describe('사주 분석 요청 목 (실제 서버 계약)', () => {
  it('요청하면 PENDING 이다가 시간이 지나면 결과와 함께 COMPLETED 가 된다', async () => {
    const created = await requestSajuAnalysis(analysisRequest);
    expect(created.data).toMatchObject({
      requestKey: analysisRequest.requestKey,
      status: 'PENDING',
    });

    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MOCK_ANALYSIS_MS);
    const done = await getSajuAnalysis(analysisRequest.requestKey);
    vi.restoreAllMocks();
    expect(done.data?.status).toBe('COMPLETED');
    expect(done.data?.result).toBeTruthy();
  });

  it('같은 requestKey 로 다시 요청하면 새로 만들지 않고 처음 입력을 유지한다', async () => {
    await requestSajuAnalysis(analysisRequest);
    await requestSajuAnalysis({ ...analysisRequest, name: '하늘' });
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + MOCK_ANALYSIS_MS);
    const reading = await getSajuReading(analysisRequest.requestKey);
    vi.restoreAllMocks();
    // 결과 화면이 쓰는 목 API 에서도 같은 분석을 찾고, 재물(WEALTH)은 MONEY 로 바뀐다.
    expect(reading).toMatchObject({ name: '바다', topic: 'MONEY' });
  });

  it('잘못된 입력은 400, 모르는 requestKey 는 404 로 서버 오류 형식(message)을 준다', async () => {
    await expect(
      requestSajuAnalysis({ ...analysisRequest, requestKey: 'not-uuid' }),
    ).rejects.toMatchObject({ status: 400, code: 'INVALID_INPUT' });
    await expect(
      requestSajuAnalysis({
        ...analysisRequest,
        concernCategory: null as unknown as 'LOVE',
      }),
    ).rejects.toMatchObject({ status: 400, code: 'INVALID_INPUT' });
    await expect(getSajuAnalysis('00000000-0000-0000-0000-000000000000')).rejects.toMatchObject({
      status: 404,
      code: 'SAJU_ANALYSIS_NOT_FOUND',
      detail: '사주 분석을 찾을 수 없어요.',
    });
  });
});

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
    await deleteMe();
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
