import { getGetHealthMockHandler } from '../__generated__/health/health.msw';

/**
 * MSW 목 핸들러. 응답 예시(example)로 만든 생성 핸들러를 쓰고,
 * 상태가 필요한 API 는 이 파일에서 직접 다룬다.
 */
export const handlers = [getGetHealthMockHandler()];
