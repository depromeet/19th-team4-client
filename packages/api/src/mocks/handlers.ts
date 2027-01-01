import { delay, http, HttpResponse } from 'msw';

import { getGetHealthMockHandler } from '../__generated__/health/health.msw';
import {
  getGetMeResponseMock,
  getGetNotificationSettingsResponseMock,
} from '../__generated__/me/me.msw';
import { getGetMissionResponseMock } from '../__generated__/missions/missions.msw';
import { getGetSajuReadingResponseSajuResultMock } from '../__generated__/saju/saju.msw';
import { getListWishSuggestionsResponseMock } from '../__generated__/wishes/wishes.msw';
import type {
  CreateMissionRecordRequest,
  CreateSajuReadingRequest,
  Mission,
  MissionRecord,
  NotificationSettings,
  SajuReading,
  SajuResult,
  UpdateNotificationSettingsRequest,
} from '../__generated__/model';
import type {
  CompleteMissionRequest,
  DailyFortuneResponse,
  DailyMissionResponse,
  HomeResponse,
  MyPageResponse,
  MyPageSajuResponse,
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

const seoulToday = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });

const latency = () => delay(400 + Math.round(Math.random() * 200));

function problem(status: number, code: string, detail: string) {
  return HttpResponse.json(
    { type: 'about:blank', title: code, status, code, detail },
    { status, headers: { 'Content-Type': 'application/problem+json' } },
  );
}

// ── 상태 ──────────────────────────────────────────────────
type StoredReading = { request: CreateSajuReadingRequest; createdAt: number };
type StoredAnalysis = { startedAt: number; name: string };
type MockState = {
  seq: number;
  /** 로그아웃·탈퇴하면 false. 이후 내 정보 API 는 401 로 응답한다. */
  signedIn: boolean;
  readings: Record<string, StoredReading>;
  analyses: Record<string, StoredAnalysis>;
  missions: Record<string, Mission>;
  todayMission: DailyMissionResponse;
  receivedStone?: StoneResponse;
  stackedStones: StoneResponse[];
  /** 홈 소원 문구와 일수를 바꿔 보려면 sessionStorage 상태에 넣는다. (없으면 MOCK_WISH, 12일째) */
  wish?: { content: string; dayCount: number };
  notificationSettings: NotificationSettings;
  /** 마이페이지에서 바꾼 사주 정보. 바꾸기 전에는 없다. */
  saju?: MyPageSajuResponse;
};

const STORAGE_KEY = 'mock-api-state-v6';

function initialTodayMission(): DailyMissionResponse {
  const fixture = getGetMissionResponseMock();
  return {
    id: 1,
    missionDate: seoulToday(),
    status: 'ASSIGNED',
    drawNo: 1,
    remainingRedraws: 1,
    mission: {
      code: 'wood-mock-01',
      name: fixture.title,
      element: fixture.element,
      description: '책상 위에 초록색 물건을 하나 올려두세요.',
      durationMinutes: fixture.durationMinutes,
      recommendedTime: '오전 추천',
      illustrationUrl: fixture.illustrationUrl,
    },
    sajuReason: { text: fixture.reason, source: 'WRITTEN' },
    wishReason: { text: fixture.wishConnection, source: 'WRITTEN', status: 'READY' },
  };
}

const initialState = (): MockState => ({
  seq: 1,
  signedIn: true,
  readings: {},
  analyses: {},
  todayMission: initialTodayMission(),
  missions: { [MOCK_IDS.mission]: getGetMissionResponseMock() },
  // 돌탑 높이를 바꿔 보려면 sessionStorage 상태(STORAGE_KEY)의 stackedStones 에 돌을 더한다.
  stackedStones: [1, 2, 3].map((id): StoneResponse => ({
    id,
    wishId: 1,
    type: id === 1 ? 'FOUNDATION' : 'MISSION',
    status: 'STACKED',
    element: 'WOOD',
    assetNo: id === 1 ? null : id,
    assetUrl: null,
    stoneDate: seoulToday(),
  })),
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
    // 처음 상태도 저장해 두어, sessionStorage 에서 값을 바꿔 다른 상태를 확인할 수 있게 한다.
    if (!raw) save();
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
  const analysis = Object.hasOwn(state.analyses, requestKey)
    ? state.analyses[requestKey]
    : undefined;
  const createdAt = analysis?.startedAt;
  if (requestKey !== MOCK_IDS.reading && createdAt === undefined) return undefined;
  return createdAt !== undefined && Date.now() - createdAt < MOCK_ANALYSIS_MS
    ? { requestKey, status: 'PENDING', result: null }
    : {
        requestKey,
        status: 'COMPLETED',
        resultFormat: 'ENGINE_V2',
        result: personalize(sajuResult, analysis?.name ?? '하늘'),
      };
}

const publicSajuHandlers = [
  http.post<never, SajuAnalysisRequest>('/api/saju/analyses', async ({ request }) => {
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

    load().analyses[body.requestKey] = { startedAt: Date.now(), name: body.name.trim() };
    save();
    return apiResponse({ requestKey: body.requestKey, status: 'PENDING', result: null }, 202);
  }),
  http.get<{ requestKey: string }>('/api/saju/analyses/:requestKey', async ({ params }) => {
    await latency();
    const analysis = analysisOf(params.requestKey);
    return analysis
      ? apiResponse(analysis)
      : apiProblem(404, 'SAJU_ANALYSIS_NOT_FOUND', '사주 분석을 찾을 수 없어요.');
  }),
  http.get<{ requestKey: string }>(
    '/api/saju/analyses/:requestKey/wish-suggestions',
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
  http.get('/api/daily-missions/today', async () => {
    await latency();
    const state = load();
    return state.signedIn
      ? apiResponse(state.todayMission)
      : apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
  }),
  http.post<{ id: string }>('/api/daily-missions/:id/redraw', async ({ params }) => {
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
      drawNo: 2,
      remainingRedraws: 0,
      mission: {
        code: 'fire-mock-01',
        name: '빨간 펜으로 오늘 할 일 한 줄 적기',
        element: 'FIRE',
        description: '오늘 할 일 하나를 빨간 펜으로 적어보세요.',
        durationMinutes: 1,
        recommendedTime: '오후 추천',
      },
      sajuReason: { text: '붉은 색으로 부족한 불의 기운을 채울 수 있어요.', source: 'WRITTEN' },
      wishReason: { text: '적어 둔 한 줄을 먼저 실천해 봐요.', source: 'WRITTEN', status: 'READY' },
    };
    state.todayMission = next;
    save();
    return apiResponse(next);
  }),
  http.post<{ id: string }, CompleteMissionRequest>(
    '/api/daily-missions/:id/complete',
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
        element: mission.mission.element,
        assetNo: 4,
        assetUrl: null,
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

// ── 홈 ────────────────────────────────────────────────────
const MOCK_WISH = '올해 안에 취뽀하기';

const homeHandlers = [
  http.get('/api/home', async () => {
    await latency();
    const { signedIn, todayMission, stackedStones, receivedStone, wish } = load();
    if (!signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    return apiResponse<HomeResponse>({
      wish: {
        id: 1,
        content: wish?.content ?? MOCK_WISH,
        startedOn: '2026-01-01',
        dayCount: wish?.dayCount ?? 12,
      },
      stackedStones,
      receivedStones: receivedStone?.status === 'RECEIVED' ? [receivedStone] : [],
      dailyMission: {
        id: todayMission.id,
        name: todayMission.mission.name,
        element: todayMission.mission.element,
        missionDate: todayMission.missionDate,
        status: todayMission.status,
      },
      stackedStoneCount: stackedStones.length,
    });
  }),
  // 쌓은 돌을 누르면 보이는 기록. 미션 이름은 오늘 미션으로 대신한다.
  http.get<{ id: string }>('/api/stones/:id', async ({ params }) => {
    await latency();
    const state = load();
    if (!state.signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    const stone = state.stackedStones.find(({ id }) => String(id) === params.id);
    if (!stone) return apiProblem(404, 'STONE_NOT_FOUND', '돌을 찾을 수 없어요.');
    const detail = { date: stone.stoneDate, assetNo: stone.assetNo, assetUrl: stone.assetUrl };
    return apiResponse(
      stone.type === 'FOUNDATION'
        ? { ...detail, content: MOCK_WISH }
        : { ...detail, name: state.todayMission.mission.name, record: null },
    );
  }),
  http.post<{ id: string }>('/api/stones/:id/stack', async ({ params }) => {
    await latency();
    const state = load();
    if (!state.signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    if (String(state.receivedStone?.id) !== params.id)
      return apiProblem(404, 'STONE_NOT_FOUND', '돌을 찾을 수 없어요.');
    if (state.receivedStone?.status === 'RECEIVED') {
      state.receivedStone = { ...state.receivedStone, status: 'STACKED' };
      state.stackedStones.push(state.receivedStone);
      save();
    }
    return apiResponse(state.receivedStone);
  }),
];

// ── 오늘의 운세 ────────────────────────────────────────────
const fortuneHandlers = [
  http.get('/api/fortunes/today', async () => {
    await latency();
    if (!load().signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    return apiResponse<DailyFortuneResponse>({
      fortuneDate: seoulToday(),
      dayPillar: '갑자일(甲子日)',
      resultFormat: 'ENGINE_V2',
      timeScores: { 새벽: 35, 아침: 60, 오전: 82, 낮: 70, 저녁: 45, 밤: 30 },
      headline: '준비한 만큼 돌아오는 날',
      adviceTitle: '망설이던 지원서 오늘 내기',
      adviceBody:
        '오늘은 甲木(큰 나무)의 날. 하늘님에게 부족한 나무 기운이 들어와 막혀 있던 일이 풀리기 좋아요. 지원서는 낮 시간에 보내보세요.',
      goodPoint: '미뤄둔 지원서 제출하기',
      cautionPoint: '마감 시간 헷갈리기',
      luckyItem: '손목시계',
      luckyColor: '연두색',
      luckyDirection: '동쪽',
    });
  }),
];

// ── 내 정보 ────────────────────────────────────────────────
const meHandlers = [
  http.get('*/api/v1/me', async () => {
    await latency();
    return load().signedIn ? HttpResponse.json(getGetMeResponseMock()) : unauthorized();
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

const MOCK_SAJU: MyPageSajuResponse = {
  name: '하늘',
  birthDate: '2001-01-18',
  birthTime: '21:05',
  calendarType: 'SOLAR',
  gender: 'FEMALE',
  leapMonth: false,
  gemstoneName: '흙 속에 묻힌 보석',
};

const myPageHandlers = [
  http.put<never, SajuAnalysisRequest>('/api/me/saju', async ({ request }) => {
    await latency();
    const state = load();
    if (!state.signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    const { requestKey, concernCategory, name, ...birth } = await request.json();
    if (!requestKey || !concernCategory || !name?.trim() || !birth.birthDate) {
      return apiProblem(400, 'INVALID_INPUT', '입력값을 확인해 주세요.');
    }
    state.analyses[requestKey] ??= { startedAt: Date.now(), name };
    const analysis = analysisOf(requestKey)!;
    if (analysis.status === 'COMPLETED') {
      state.saju = { ...MOCK_SAJU, ...birth, leapMonth: birth.leapMonth ?? false, name };
    }
    save();
    return apiResponse(analysis, analysis.status === 'PENDING' ? 202 : 200);
  }),
  http.delete('/api/me', async () => {
    await latency();
    if (!load().signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    memory = { ...initialState(), signedIn: false };
    save();
    return new HttpResponse(null, { status: 204 });
  }),
  http.get('/api/me', async () => {
    await latency();
    if (!load().signedIn) return apiProblem(401, 'MISSING_ACCESS_TOKEN', '인증이 필요합니다.');
    return apiResponse<MyPageResponse>({
      saju: load().saju ?? MOCK_SAJU,
      stackedStoneCount: 48,
      fulfilledWishCount: 1,
      longestStreakDays: 7,
    });
  }),
  http.get('/api/me/saju/analysis', async () => {
    await latency();
    return load().signedIn
      ? apiResponse<SajuAnalysisResponse>({
          requestKey: '45925a31-4a6e-4b24-b4c9-2ba5a02dfa68',
          status: 'COMPLETED',
          resultFormat: 'ENGINE_V2',
          result: personalize(sajuResult, load().saju?.name ?? MOCK_SAJU.name),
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
  ...homeHandlers,
  ...fortuneHandlers,
  ...meHandlers,
  ...myPageHandlers,
  ...authHandlers,
];
