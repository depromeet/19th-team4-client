import type { FieldErrorResponse } from './server/__generated__/model/field-error-response';

const BASE_URL = typeof window === 'undefined' ? (process.env.NEXT_PUBLIC_API_BASE_URL ?? '') : '';
const BACKEND_API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL?.replace(/\/$/, '') ?? '';
const SAJU_API_BASE_URL = process.env.NEXT_PUBLIC_SAJU_API_BASE_URL?.replace(/\/$/, '') ?? '';

export const isLivePublicSaju = Boolean(SAJU_API_BASE_URL);

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code?: string,
    message?: string,
    public readonly errors?: Required<FieldErrorResponse>[],
  ) {
    super(message || '잠시 후 다시 시도해 주세요.');
    this.name = 'ApiError';
  }
}

/** orval 이 오류 타입 자리에 쓰는 타입 */
export type ErrorType<_Error> = ApiError;
/** orval 이 요청 본문 자리에 쓰는 타입 */
export type BodyType<Body> = Body;

const INVALID_BODY = Symbol('invalid-body');

async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return INVALID_BODY;
  }
}

export async function http<T>(url: string, init: RequestInit = {}): Promise<T> {
  return request(`${BASE_URL}${url}`, { ...init, credentials: 'include' });
}

let getServerAccessToken: () => string | null = () => null;

export function setServerAccessTokenProvider(provider: () => string | null) {
  getServerAccessToken = provider;
}

function publicRequest<T>(url: string, init: RequestInit) {
  const headers = new Headers(init.headers);
  headers.delete('Authorization');
  return request<T>(url, { ...init, headers, credentials: 'omit' });
}

export function publicHttp<T>(url: string, init: RequestInit = {}): Promise<T> {
  return publicRequest(BACKEND_API_BASE_URL + url, init);
}

export function publicSajuHttp<T>(url: string, init: RequestInit = {}): Promise<T> {
  return publicRequest(SAJU_API_BASE_URL + url, init);
}

// 같은 탭에서 홈·운세 요청이 동시에 만료되면 재발급을 한 번만 요청한다.
let refreshing: Promise<void> | undefined;

export async function serverHttp<T>(url: string, init: RequestInit = {}): Promise<T> {
  // 기존 카카오 콜백이 탭에 저장한 토큰은 쿠키 로그인으로 전환할 때까지 유지한다.
  const token = getServerAccessToken();
  if (token) {
    const base =
      BACKEND_API_BASE_URL || (process.env.NEXT_PUBLIC_AUTH_API_BASE_URL ?? '').replace(/\/$/, '');
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    return request(base + url, { ...init, headers, credentials: 'omit' });
  }

  const send = () => request<T>('/api' + url, { ...init, credentials: 'same-origin' });
  try {
    return await send();
  } catch (error) {
    if (
      !(error instanceof ApiError) ||
      error.status !== 401 ||
      error.code === 'MISSING_ACCESS_TOKEN' ||
      typeof window === 'undefined' ||
      init.signal?.aborted
    )
      throw error;
    refreshing ??= request<void>('/api/auth/refresh', {
      method: 'POST',
      credentials: 'same-origin',
    }).finally(() => {
      refreshing = undefined;
    });
    try {
      await refreshing;
    } catch (cause) {
      // 갱신 서버의 일시 장애를 로그아웃으로 처리하면 남은 쿠키 때문에 홈으로 되돌아온다.
      if (cause instanceof ApiError && [400, 401, 403].includes(cause.status)) throw error;
      throw cause;
    }
    return send();
  }
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  const body = await readJson(response);
  if (!response.ok) {
    const { code, detail, message, errors } = (typeof body === 'object' && body ? body : {}) as {
      code?: unknown;
      detail?: unknown;
      message?: unknown;
      errors?: unknown;
    };
    throw new ApiError(
      response.status,
      typeof code === 'string' ? code : undefined,
      typeof message === 'string' ? message : typeof detail === 'string' ? detail : undefined,
      Array.isArray(errors)
        ? errors.filter(
            (item) => typeof item?.field === 'string' && typeof item.reason === 'string',
          )
        : undefined,
    );
  }
  // 본문이 없어야 하는 204 외에는 JSON 본문이 있어야 한다. (프록시가 HTML 로그인 페이지를 200 으로 주는 경우 등)
  if (response.status !== 204 && (body === undefined || body === INVALID_BODY)) {
    throw new ApiError(response.status, 'INVALID_RESPONSE', '응답을 읽지 못했어요.');
  }
  return body as T;
}
