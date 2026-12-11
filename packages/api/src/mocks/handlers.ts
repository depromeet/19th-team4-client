import { delay, http, HttpResponse } from 'msw';

import { getGetHealthMockHandler } from '../__generated__/health/health.msw';
import {
  getGetMeResponseMock,
  getGetNotificationSettingsResponseMock,
} from '../__generated__/me/me.msw';
import { getGetMissionResponseMock } from '../__generated__/missions/missions.msw';
import { getGetSajuReadingResponseSajuResultMock } from '../__generated__/saju/saju.msw';
import { getGetSajuAnalysisResponseSajuAnalysisResultMock } from '../__generated__/saju-analysis/saju-analysis.msw';
import { getListWishSuggestionsResponseMock } from '../__generated__/wishes/wishes.msw';
import type {
  CreateMissionRecordRequest,
  CreateSajuReadingRequest,
  ConcernCategory,
  Mission,
  MissionRecord,
  NotificationSettings,
  SajuAnalysisRequest,
  SajuAnalysisResponse,
  SajuReading,
  SajuResult,
  Topic,
  UpdateNotificationSettingsRequest,
} from '../__generated__/model';
import type {
  CompleteMissionRequest,
  DailyMissionResponse,
  MyPageResponse,
  SajuAnalysisRequest,
  SajuAnalysisResponse,
  StoneResponse,
} from '../server/__generated__/model';
import { sajuResult } from './saju-result';
import { apiProblem, apiResponse } from './server-response';

/**
 * 상태가 필요한 API 의 목 핸들러.
 * - 예시 id(MOCK_IDS)는 처음부터 있고, 그 밖의 모르는 id 는 404 로 응답한다.
 * - 브라우저에서는 상태를 sessionStorage 에 두어 새로고침해도 이어진다. (Node 테스트는 메모리)
 */
export const MOCK_IDS = {
  /** 완료된 예시 사주 분석 */
  reading: 'reading-1',
  /** 분석에 실패한 예시 */
  readingFailed: 'reading-failed',
  /** 오늘의 개운 미션 예시 */
  mission: 'mission-1',
} as const;

/** 분석이 끝나기까지 걸리는 시간 */
export const MOCK_ANALYSIS_MS = 3_000;

const latency = () => delay(400 + Math.round(Math.random() * 200));

function problem(status: number, code: string, detail: string) {
  return HttpResponse.json(
    { type: 'about:blank', title: code, status, code, detail },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

// ── 상태 ──────────────────────────────────────────────────
type StoredReading = { request: CreateSajuReadingRequest; createdAt: number };
type MockState = {
  seq: number;
  /** 로그아웃·탈퇴하면 false. 이후 내 정보 API 는 401 로 응답한다. */
  signedIn: boolean;
  readings: Record<string, StoredReading>;
  analysisStartedAt: Record<string, number>;
  missions: Record<string, Mission>;
  todayMission: DailyMissionResponse;
  receivedStone?: StoneResponse;
  notificationSettings: NotificationSettings;
};

const STORAGE_KEY = 'mock-api-state-v3';

function initialTodayMission(): DailyMissionResponse {
  const fixture = getGetMissionResponseMock();
  return {
    id: 1,
    name: fixture.title,
    missionDate: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }),
    status: 'ASSIGNED',
    drawNo: 1,
    remainingRedraws: 1,
    element: fixture.element,
    description: '책상 위에 초록색 물건을 하나 올려두세요.',
    durationMinutes: fixture.durationMinutes,
    recommendedTime: '오전 추천',
    illustrationUrl: fixture.illustrationUrl,
    sajuReason: fixture.reason,
    wishReason: fixture.wishConnection,
  };
}

const initialState = (): MockState => ({
  seq: 1,
  signedIn: true,
  readings: {},
  analysisStartedAt: {},
  todayMission: initialTodayMission(),
  missions: { [MOCK_IDS.mission]: getGetMissionResponseMock() },
  notificationSettings: getGetNotificationSettingsResponseMock(),
});

function storage(): Storage | undefined {
  try {
    return globalThis.sessionStorage;
  } catch {
    return undefined;
  }
}

let memory: MockState | undefined;

function load(): MockState {
  if (memory) return memory;
  try {
    const raw = storage()?.getItem(STORAGE_KEY);
    memory = raw ? (JSON.parse(raw) as MockState) : initialState();
  } catch {
    memory = initialState();
  }
  return memory;
}

function save() {
  try {
    storage()?.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // 저장하지 못해도 이번 페이지 동안은 메모리 상태로 동작한다.
  }
}

/** 테스트마다 처음 상태로 되돌린다. */
export function resetMockState() {
  memory = initialState();
  save();
}

// ── 사주 분석 ──────────────────────────────────────────────
/** 예시 결과 안의 이름(하늘)을 요청한 이름으로 바꾼다. 문자열 필드만 바꾸므로 특수문자에도 안전하다. */
function personalize<T>(value: T, name: string): T {
  if (typeof value === 'string') return value.replaceAll('하늘', () => name) as T;
  if (Array.isArray(value)) return value.map((item) => personalize(item, name)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, personalize(item, name)]),
    ) as T;
  }
  return value;
}

function readingOf(id: string): SajuReading | undefined {
  if (id === MOCK_IDS.readingFailed) {
    return { id, status: 'FAILED', name: '하늘', topic: null, result: null };
  }
  const { readings } = load();
  const created = Object.hasOwn(readings, id) ? readings[id] : undefined;
  if (!created && id !== MOCK_IDS.reading) return undefined;
  const name = created?.request.name ?? '하늘';
  const topic = created ? created.request.topic : 'CAREER';
  if (created && Date.now() - created.createdAt < MOCK_ANALYSIS_MS) {
    return { id, status: 'ANALYZING', name, topic, result: null };
  }
  const result: SajuResult = personalize(getGetSajuReadingResponseSajuResultMock(), name);
  return { id, status: 'COMPLETED', name, topic, result };
}

const sajuHandlers = [
  http.post<never, CreateSajuReadingRequest>('*/api/v1/saju-readings', async ({ request }) => {
    await latency();
    const body = await request.json();
    if (!body?.name?.trim() || !body.birth?.date) {
      return problem(400, 'INVALID_PROFILE', '이름과 생년월일을 확인해 주세요.');
    }
    const state = load();
    const id = `reading-new-${Date.now().toString(36)}-${state.seq++}`;
    state.readings[id] = { request: body, createdAt: Date.now() };
    save();
    return HttpResponse.json({ id, status: 'ANALYZING' }, { status: 202 });
  }),
  http.get<{ readingId: string }>('*/api/v1/saju-readings/:readingId', async ({ params }) => {
    await latency();
    const reading = readingOf(params.readingId);
    if (!reading) return problem(404, 'READING_NOT_FOUND', '사주 분석을 찾을 수 없어요.');
    return HttpResponse.json(reading);
  }),
];

// ── 사주 분석 요청·조회 (실제 서버 계약) ─────────────────────
// 결과 화면은 아직 /api/v1/saju-readings 를 쓰므로, 같은 저장소에 requestKey 를 id 로 넣어 함께 찾게 한다.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CONCERN_TOPIC: Record<ConcernCategory, Topic> = {
  LOVE: 'LOVE',
  CAREER: 'CAREER',
  WEALTH: 'MONEY',
  STUDY: 'STUDY',
  HEALTH: 'HEALTH',
  RELATIONSHIP: 'RELATIONSHIP',
};

function serverError(status: number, code: string, message: string) {
  return HttpResponse.json({ status, code, message, errors: [] }, { status });
}

function analysisOf(requestKey: string): SajuAnalysisResponse | undefined {
  const reading = readingOf(requestKey);
  if (!reading) return undefined;
  if (reading.status === 'ANALYZING') return { requestKey, status: 'PENDING', result: null };
  if (reading.status === 'FAILED') return { requestKey, status: 'FAILED', result: null };
  return {
    requestKey,
    status: 'COMPLETED',
    result: getGetSajuAnalysisResponseSajuAnalysisResultMock(),
  };
}

function analysisResponse(analysis: SajuAnalysisResponse) {
  const status = analysis.status === 'PENDING' ? 202 : 200;
  return HttpResponse.json({ status, data: analysis }, { status });
}

const sajuAnalysisHandlers = [
  http.post<never, SajuAnalysisRequest>('*/saju/analyses', async ({ request }) => {
    await latency();
    const body = await request.json();
    if (
      !UUID.test(body?.requestKey ?? '') ||
      !body.name?.trim() ||
      !body.birthDate ||
      !Object.hasOwn(CONCERN_TOPIC, body.concernCategory ?? '')
    ) {
      return serverError(400, 'INVALID_INPUT', '입력값을 확인해 주세요.');
    }
    // 같은 requestKey 면 새로 만들지 않고 지금 상태를 준다.
    const existing = analysisOf(body.requestKey);
    if (existing) return analysisResponse(existing);

    const state = load();
    state.readings[body.requestKey] = {
      request: {
        name: body.name.trim(),
        gender: body.gender,
        birth: {
          date: body.birthDate,
          time: body.birthTime ?? null,
          calendar: body.calendarType,
        },
        topic: CONCERN_TOPIC[body.concernCategory],
      },
      createdAt: Date.now(),
    };
    save();
    return analysisResponse({ requestKey: body.requestKey, status: 'PENDING', result: null });
  }),
  http.get<{ requestKey: string }>('*/saju/analyses/:requestKey', async ({ params }) => {
    await latency();
    if (!UUID.test(params.requestKey)) {
      return serverError(400, 'INVALID_INPUT', '요청 키 형식이 올바르지 않아요.');
    }
    const analysis = analysisOf(params.requestKey);
    if (!analysis) {
      return serverError(404, 'SAJU_ANALYSIS_NOT_FOUND', '사주 분석을 찾을 수 없어요.');
    }
    return HttpResponse.json({ status: 200, data: analysis });
  }),
];

// ── 소원 추천 ──────────────────────────────────────────────
const wishHandlers = [
  http.get<{ readingId: string }>(
    '*/api/v1/saju-readings/:readingId/wish-suggestions',
    async ({ params }) => {
      await latency();
      const reading = readingOf(params.readingId);
      if (!reading) return problem(404, 'READING_NOT_FOUND', '사주 분석을 찾을 수 없어요.');
      if (reading.status !== 'COMPLETED') {
        return problem(
          409,
          'READING_NOT_COMPLETED',
          '사주 분석이 끝난 뒤에 소원을 추천할 수 있어요.',
        );
      }
      return HttpResponse.json({
        ...getListWishSuggestionsResponseMock(),
        readingName: reading.name,
      });
    },
  ),
];

function analysisOf(requestKey: string): SajuAnalysisResponse | undefined {
  if (requestKey === MOCK_IDS.readingFailed) return { requestKey, status: 'FAILED', result: null };

  const state = load();
  const createdAt = Object.hasOwn(state.analysisStartedAt, requestKey)
    ? state.analysisStartedAt[requestKey]
    : undefined;
  if (requestKey !== MOCK_IDS.reading && createdAt === undefined) return undefined;
  return createdAt !== undefined && Date.now() - createdAt < MOCK_ANALYSIS_MS
    ? { requestKey, status: 'PENDING', result: null }
    : { requestKey, status: 'COMPLETED', result: sajuResult };
}

const publicSajuHandlers = [
  http.post<never, SajuAnalysisRequest>('/saju/analyses', async ({ request }) => {
    await latency();
    const body = await request.json();
    if (
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body?.requestKey) ||
      !body.name?.trim() ||
      !body.birthDate ||
      !body.concernCategory
    ) {
      return apiProblem(400, 'INVALID_INPUT', '입력값을 확인해 주세요.');
    }
    const existing = analysisOf(body.requestKey);
    if (existing) return apiResponse(existing, existing.status === 'PENDING' ? 202 : 200);

    load().analysisStartedAt[body.requestKey] = Date.now();
    save();
    return apiResponse({ requestKey: body.requestKey, status: 'PENDING', result: null }, 202);
  }),
  http.get<{ requestKey: string }>('/saju/analyses/:requestKey', async ({ params }) => {
    await latency();
    const analysis = analysisOf(params.requestKey);
    return analysis
      ? apiResponse(analysis)
      : apiProblem(404, 'SAJU_ANALYSIS_NOT_FOUND', '사주 분석을 찾을 수 없어요.');
  }),
  http.get<{ requestKey: string }>(
    '/saju/analyses/:requestKey/wish-suggestions',
    async ({ params }) => {
      await latency();
      const analysis = analysisOf(params.requestKey);
      if (!analysis)
        return apiProblem(404, 'SAJU_ANALYSIS_NOT_FOUND', '사주 분석을 찾을 수 없어요.');
      if (analysis.status !== 'COMPLETED') {
        return apiProblem(
          409,
          'SAJU_ANALYSIS_NOT_COMPLETED',
          '사주 분석이 끝난 뒤에 소원을 추천할 수 있어요.',
        );
      }
      return apiResponse(analysis.result?.wishSuggestions ?? null);
    },
  ),
];

// ── 개운 미션 ──────────────────────────────────────────────
const REROLL_POOL: Omit<Mission, 'id' | 'towerId' | 'rerollsRemaining' | 'completed'>[] = [
  {
    element: 'FIRE',
    title: '빨간 펜으로 오늘 할 일 한 줄 적기',
    durationMinutes: 1,
    recommendedTime: 'AFTERNOON',
    reason:
      '빨강은 火의 기운을 깨우는 색이에요. 한낮(火의 시간)에 쓰면 미뤄둔 일을 꺼낼 힘이 붙어요.',
    wishConnection: '적어 둔 한 줄이, 준비한 걸 먼저 꺼내 보이는 연습이 돼요.',
    illustrationUrl: null,
  },
];

const unauthorized = () => problem(401, 'UNAUTHORIZED', '다시 로그인해 주세요.');

/** 등록된 미션만 찾는다. (상속된 객체 속성 이름과 겹치는 id 를 무시) */
const findMission = (state: MockState, id: string) =>
  Object.hasOwn(state.missions, id) ? state.missions[id] : undefined;

const missionCompleted = () => problem(409, 'MISSION_COMPLETED', '이미 실천한 미션이에요.');
const notFoundMission = () => problem(404, 'MISSION_NOT_FOUND', '미션을 찾을 수 없어요.');

const missionHandlers = [
  http.get<{ missionId: string }>('*/api/v1/missions/:missionId', async ({ params }) => {
    await latency();
    const state = load();
    if (!state.signedIn) return unauthorized();
    const mission = findMission(state, params.missionId);
    return mission ? HttpResponse.json(mission) : notFoundMission();
  }),
  http.post<{ missionId: string }>('*/api/v1/missions/:missionId/rerolls', async ({ params }) => {
    await latency();
    const state = load();
    if (!state.signedIn) return unauthorized();
    const mission = findMission(state, params.missionId);
    if (!mission) return notFoundMission();
    if (mission.completed) return missionCompleted();
    if (mission.rerollsRemaining <= 0) {
      return problem(409, 'REROLL_LIMIT_REACHED', '오늘은 더 다시 뽑을 수 없어요.');
    }
    const next: Mission = {
      ...REROLL_POOL[(state.seq - 1) % REROLL_POOL.length]!,
      id: `mission-reroll-${state.seq++}`,
      towerId: mission.towerId,
      rerollsRemaining: mission.rerollsRemaining - 1,
      completed: false,
    };
    // 다시 뽑은 미션이 기존 미션을 대체한다. 이전 id 는 더 이상 쓸 수 없다.
    delete state.missions[mission.id];
    state.missions[next.id] = next;
    save();
    return HttpResponse.json(next, { status: 201 });
  }),
  http.post<{ missionId: string }, CreateMissionRecordRequest>(
    '*/api/v1/missions/:missionId/records',
    async ({ params, request }) => {
      await latency();
      const { memo } = await request.json();
      const state = load();
      if (!state.signedIn) return unauthorized();
      const mission = findMission(state, params.missionId);
      if (!mission) return notFoundMission();
      // 글자 수는 API 계약과 같이 코드 포인트로 센다.
      if (
        memo !== null &&
        (typeof memo !== 'string' || !memo.trim() || Array.from(memo).length > 50)
      ) {
        return problem(400, 'INVALID_MEMO', '기록은 1–50자로 남겨 주세요.');
      }
      if (mission.completed) return missionCompleted();
      mission.completed = true;
      save();
      const record: MissionRecord = {
        id: `record-${mission.id}`,
        missionId: mission.id,
        towerId: mission.towerId,
        stoneId: `stone-${mission.id}`,
        memo,
      };
      return HttpResponse.json(record, { status: 201 });
    },
  ),
];

const todayMissionHandlers = [
  http.get('/daily-missions/today', async () => {
    await latency();
    const state = load();
    return state.signedIn
      ? apiResponse(state.todayMission)
      : apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
  }),
  http.post<{ id: string }>('/daily-missions/:id/redraw', async ({ params }) => {
    await latency();
    const state = load();
    const mission = state.todayMission;
    if (!state.signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    if (params.id === '1' && mission.drawNo === 2) return apiResponse(mission);
    if (String(mission.id) !== params.id)
      return apiProblem(404, 'MISSION_NOT_FOUND', '미션을 찾을 수 없어요.');
    if (mission.remainingRedraws === 0 || mission.status !== 'ASSIGNED') {
      return apiProblem(409, 'MISSION_REDRAW_NOT_ALLOWED', '미션을 다시 뽑을 수 없어요.');
    }
    const next: DailyMissionResponse = {
      ...mission,
      id: 2,
      name: '빨간 펜으로 오늘 할 일 한 줄 적기',
      description: '오늘 할 일 하나를 빨간 펜으로 적어보세요.',
      drawNo: 2,
      remainingRedraws: 0,
      element: 'FIRE',
      durationMinutes: 1,
      recommendedTime: '오후 추천',
      sajuReason: '붉은 색으로 부족한 불의 기운을 채울 수 있어요.',
      wishReason: '적어 둔 한 줄을 먼저 실천해 봐요.',
    };
    state.todayMission = next;
    save();
    return apiResponse(next);
  }),
  http.post<{ id: string }, CompleteMissionRequest>(
    '/daily-missions/:id/complete',
    async ({ params, request }) => {
      await latency();
      const state = load();
      const mission = state.todayMission;
      if (!state.signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
      if (String(mission.id) !== params.id)
        return apiProblem(404, 'MISSION_NOT_FOUND', '미션을 찾을 수 없어요.');
      if (state.receivedStone) return apiResponse(state.receivedStone);
      const { record } = await request.json();
      if (
        record != null &&
        (typeof record !== 'string' || !record.trim() || Array.from(record).length > 50)
      ) {
        return apiProblem(400, 'INVALID_INPUT', '기록은 1–50자로 남겨 주세요.');
      }
      const stone: StoneResponse = {
        id: 100 + mission.id,
        wishId: 1,
        type: 'MISSION',
        status: 'RECEIVED',
        element: mission.element,
        stoneDate: mission.missionDate,
        dailyMissionId: mission.id,
      };
      state.todayMission = { ...mission, status: 'COMPLETED' };
      state.receivedStone = stone;
      save();
      return apiResponse(stone);
    },
  ),
];

// ── 내 정보 ────────────────────────────────────────────────
const meHandlers = [
  http.get('*/api/v1/me', async () => {
    await latency();
    return load().signedIn ? HttpResponse.json(getGetMeResponseMock()) : unauthorized();
  }),
  http.delete('*/api/v1/me', async () => {
    await latency();
    const state = load();
    if (!state.signedIn) return unauthorized();
    // 탈퇴하면 이 계정의 목 데이터도 지운다.
    memory = { ...initialState(), signedIn: false };
    save();
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('*/api/v1/me/notification-settings', async () => {
    await latency();
    const state = load();
    return state.signedIn ? HttpResponse.json(state.notificationSettings) : unauthorized();
  }),
  http.patch<never, UpdateNotificationSettingsRequest>(
    '*/api/v1/me/notification-settings',
    async ({ request }) => {
      await latency();
      const state = load();
      if (!state.signedIn) return unauthorized();
      const patch = await request.json();
      const entries = Object.entries(patch ?? {});
      const valid =
        entries.length > 0 &&
        entries.every(
          ([key, value]) => key in state.notificationSettings && typeof value === 'boolean',
        );
      if (!valid) return problem(400, 'INVALID_SETTINGS', '알림 설정 값을 확인해 주세요.');
      state.notificationSettings = { ...state.notificationSettings, ...patch };
      save();
      return HttpResponse.json(state.notificationSettings);
    },
  ),
];

const myPageHandlers = [
  http.get('/me', async () => {
    await latency();
    if (!load().signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    return apiResponse<MyPageResponse>({
      saju: {
        name: '하늘',
        birthDate: '2001-01-18',
        birthTime: '21:05',
        calendarType: 'SOLAR',
        gender: 'FEMALE',
        leapMonth: false,
        gemstoneName: '흙 속에 묻힌 보석',
      },
      stackedStoneCount: 48,
      fulfilledWishCount: 1,
      longestStreakDays: 7,
    });
  }),
  http.get('/me/saju/analysis', async () => {
    await latency();
    return load().signedIn
      ? apiResponse<SajuAnalysisResponse>({
          requestKey: '45925a31-4a6e-4b24-b4c9-2ba5a02dfa68',
          status: 'COMPLETED',
          result: sajuResult,
        })
      : apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
  }),
];

const authHandlers = [
  http.post('*/api/v1/auth/logout', async () => {
    await latency();
    load().signedIn = false;
    save();
    return new HttpResponse(null, { status: 204 });
  }),
];

export const handlers = [
  getGetHealthMockHandler(),
  ...sajuHandlers,
  ...publicSajuHandlers,
  ...wishHandlers,
  ...missionHandlers,
  ...todayMissionHandlers,
  ...meHandlers,
  ...myPageHandlers,
  ...authHandlers,
];
