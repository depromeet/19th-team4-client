import { delay, http, HttpResponse } from 'msw';

import { getGetHealthMockHandler } from '../__generated__/health/health.msw';
import { getGetSajuReadingResponseSajuResultMock } from '../__generated__/saju/saju.msw';
import { getListWishSuggestionsResponseMock } from '../__generated__/wishes/wishes.msw';
import type { CreateSajuReadingRequest, SajuReading, SajuResult } from '../__generated__/model';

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
  readings: Record<string, StoredReading>;
};

const STORAGE_KEY = 'mock-api-state';

const initialState = (): MockState => ({ seq: 1, readings: {} });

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

export const handlers = [getGetHealthMockHandler(), ...sajuHandlers, ...wishHandlers];
