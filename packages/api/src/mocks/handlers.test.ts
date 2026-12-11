import { setupServer } from 'msw/node';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSajuReading, listWishSuggestions, getSajuReading, getHealth } from '../index';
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

describe('health 목', () => {
  it('서버 상태를 알려준다', async () => {
    expect(await getHealth()).toEqual({ status: 'UP' });
  });
});
