'use client';

import {
  SajuAnalysisRequestCalendarType,
  SajuAnalysisRequestConcernCategory,
  SajuAnalysisRequestGender,
} from '@moun/api/server';
import { useSyncExternalStore } from 'react';
import { z } from 'zod';

import { wishTextSchema } from '@/shared/utils/wish';

/**
 * 로그인 전후로 이어지는 흐름(정보 입력·약관 동의 → 사주 분석 → 소원 입력)에서 모은 값.
 * 로그인(OAuth) 리다이렉트를 거쳐도 남도록 sessionStorage 에 두고, 로그인 후 서버로 보낸 뒤 비운다.
 * 개인정보(이름·생년월일)가 들어 있으므로 URL 에 넣지 않는다.
 */
const profileSchema = z.object({
  name: z.string().min(1).max(10),
  gender: z.enum(SajuAnalysisRequestGender),
  // 음력 2월 30일도 가능하므로 날짜 형식만 확인한다.
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  birthTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable(),
  calendarType: z.enum(SajuAnalysisRequestCalendarType),
  leapMonth: z.boolean().optional(),
});

const legacyProfileSchema = profileSchema
  .pick({ name: true, gender: true })
  .extend({
    birth: z.object({
      date: profileSchema.shape.birthDate,
      time: profileSchema.shape.birthTime,
      calendar: profileSchema.shape.calendarType,
    }),
  })
  .transform(({ birth, ...profile }) => ({
    ...profile,
    birthDate: birth.date,
    birthTime: birth.time,
    calendarType: birth.calendar,
  }));

const requestKeySchema = z.string().min(1);
const wishSchema = z.object({
  requestKey: requestKeySchema,
  content: wishTextSchema,
  source: z.enum(['suggestion', 'custom']),
});

const legacyWishSchema = z
  .object({
    readingId: requestKeySchema,
    text: wishTextSchema,
    suggestionId: z.string().optional(),
  })
  .transform(({ readingId, text, suggestionId }): z.infer<typeof wishSchema> => ({
    requestKey: readingId,
    content: text,
    source: suggestionId ? 'suggestion' : 'custom',
  }));

const flowDraftSchema = z.object({
  /** 정보 입력 ~ 약관 동의 중인 값. 새로고침해도 이어서 입력한다. (형식 검사는 각 단계에서 한다) */
  onboarding: z
    .object({
      agreements: z.object({
        privacy: z.boolean(),
        service: z.boolean(),
        age: z.boolean(),
        marketing: z.boolean(),
      }),
      name: z.string(),
      gender: z.enum(SajuAnalysisRequestGender).nullable(),
      birthDate: z.string(),
      calendarType: z.enum(SajuAnalysisRequestCalendarType),
      birthTime: z.string().nullable(),
      concernCategory: z.enum(SajuAnalysisRequestConcernCategory).nullable(),
      /** 고민 분야 안의 상황과 직접 쓴 고민. 아직 분석 요청에는 보낼 자리가 없다 */
      situation: z.string().nullable().default(null),
      detail: z.string().default(''),
      /** 약관 동의를 마쳤는지. 마쳤으면 약관 시트를 다시 열지 않는다 */
      agreed: z.boolean().default(false),
    })
    .optional()
    .catch(undefined),
  profile: profileSchema.or(legacyProfileSchema).optional().catch(undefined),
  concernCategory: z.enum(SajuAnalysisRequestConcernCategory).optional().catch(undefined),
  submitted: z.boolean().optional().catch(undefined),
  requestKey: requestKeySchema.optional().catch(undefined),
  wish: wishSchema.or(legacyWishSchema).optional().catch(undefined),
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
export function wishFor(draft: FlowDraft, requestKey: string | null) {
  return draft.wish?.requestKey === requestKey ? draft.wish : undefined;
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
    const { readingId, analysisTopic, analysisSubmitted, ...draft }: Record<string, unknown> =
      JSON.parse(raw);
    const parsed = flowDraftSchema.safeParse({
      ...draft,
      ...(readingId && !draft.requestKey ? { requestKey: readingId } : {}),
      ...(analysisTopic && !draft.concernCategory
        ? { concernCategory: analysisTopic === 'MONEY' ? 'WEALTH' : analysisTopic }
        : {}),
      ...(analysisSubmitted !== undefined && draft.submitted === undefined
        ? { submitted: analysisSubmitted }
        : {}),
    });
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
  // 다시 읽을 때와 같은 규칙으로 걸러, 로그인 리다이렉트 전후의 값이 같게 한다.
  write({ ...readFlowDraft(), ...flowDraftSchema.parse(patch) });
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
