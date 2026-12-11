'use client';

import { useSyncExternalStore } from 'react';
import { z } from 'zod';

import { wishTextSchema } from '@/shared/utils/wish';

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
  /** 고른 소원. 어느 사주 분석에서 고른 것인지 함께 둔다. */
  wish: z
    .object({
      readingId: z.string().min(1),
      text: wishTextSchema,
      /** 추천 소원을 골랐으면 그 id, 직접 입력했으면 없음 */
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
export type NotificationChoice = NonNullable<FlowDraft['notifications']>;

const DEFAULT_NOTIFICATIONS: NotificationChoice = { morningFortune: true, eveningRecord: true };

export function resolveNotifications(draft: FlowDraft): NotificationChoice {
  return draft.notifications ?? DEFAULT_NOTIFICATIONS;
}

/** 이 분석에서 고른 소원 (다른 분석에서 고른 소원은 쓰지 않는다) */
export function wishFor(draft: FlowDraft, readingId: string) {
  return draft.wish?.readingId === readingId ? draft.wish : undefined;
}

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

// 외부 스토어 스냅샷은 같은 값에 대해 같은 참조를 반환해야 한다.
export function useFlowDraft<T>(select: (draft: FlowDraft) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(readFlowDraft()),
    () => select(EMPTY),
  );
}
