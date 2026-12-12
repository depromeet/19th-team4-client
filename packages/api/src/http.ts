import type { FieldErrorResponse } from './server/__generated__/model/field-error-response';

const BASE_URL = typeof window === 'undefined' ? (process.env.NEXT_PUBLIC_API_BASE_URL ?? '') : '';
const BACKEND_API_BASE_URL = (
  process.env.NEXT_PUBLIC_BACKEND_API_BASE_URL ||
  process.env.NEXT_PUBLIC_AUTH_API_BASE_URL ||
  ''
).replace(/\/$/, '');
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

export function serverHttp<T>(url: string, init: RequestInit = {}): Promise<T> {
  const publicSaju = url === '/saju/analyses' || url.startsWith('/saju/analyses/');
  const token = publicSaju ? null : getServerAccessToken();
  if (!token)
    return request(`${publicSaju ? SAJU_API_BASE_URL : BACKEND_API_BASE_URL}${url}`, {
      ...init,
      credentials: 'omit',
    });
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  return request(`${BACKEND_API_BASE_URL}${url}`, { ...init, headers, credentials: 'omit' });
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
