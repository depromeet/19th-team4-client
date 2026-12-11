'use client';

import { useSyncExternalStore } from 'react';
import { z } from 'zod';

/**
 * 로그인 전 흐름(온보딩 → 사주 분석 → 소원 선택 → 알림 안내)에서 모은 값.
 * 로그인(OAuth) 리다이렉트를 거쳐도 남도록 sessionStorage 에 두고, 로그인 후 서버로 보낸 뒤 비운다.
 * 개인정보(이름·생년월일)가 들어 있으므로 URL 에 넣지 않는다.
 */
const flowDraftSchema = z.object({
  // 필드 하나가 잘못돼도 나머지는 살리도록 필드마다 따로 검증한다.
  profile: z
    .object({
      name: z.string().min(1).max(10),
      gender: z.enum(['FEMALE', 'MALE']),
      birth: z.object({
        // 음력 날짜(예 02-30)도 받으므로 형식만 본다.
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        time: z
          .string()
          .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
          .nullable(),
        calendar: z.enum(['SOLAR', 'LUNAR']),
      }),
    })
    .optional()
    .catch(undefined),
  readingId: z.string().min(1).optional().catch(undefined),
  wish: z
    .object({
      text: z.string().min(1).max(20),
      suggestionId: z.string().optional(),
    })
    .optional()
    .catch(undefined),
  /** 로그인 전에 고른 알림 수신 여부. 가입 후 알림 설정으로 보낸다. */
  notifications: z
    .object({ morningFortune: z.boolean(), eveningRecord: z.boolean() })
    .optional()
    .catch(undefined),
});

export type FlowDraft = z.infer<typeof flowDraftSchema>;

const STORAGE_KEY = 'flow-draft';
const EMPTY: FlowDraft = {};
const listeners = new Set<() => void>();
/** 저장소를 쓸 수 없을 때(사파리 사생활 보호 모드 등)도 이번 페이지 동안은 값을 기억한다. */
let current: FlowDraft | undefined;

function readStorage(): FlowDraft {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = flowDraftSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function readFlowDraft(): FlowDraft {
  current ??= readStorage();
  return current;
}

function write(next: FlowDraft) {
  current = next;
  try {
    if (Object.values(next).every((value) => value === undefined)) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // 저장에 실패해도 메모리 값으로 흐름은 이어진다. (새로고침하면 사라진다)
  }
  listeners.forEach((listener) => listener());
}

export function updateFlowDraft(patch: Partial<FlowDraft>) {
  write({ ...readFlowDraft(), ...patch });
}

export function clearFlowDraft() {
  write({});
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** 서버 렌더에서는 빈 값이다. 브라우저 전용 영역(ClientBoundary) 안에서 쓴다. */
export function useFlowDraft(): FlowDraft {
  return useSyncExternalStore(subscribe, readFlowDraft, () => EMPTY);
}
