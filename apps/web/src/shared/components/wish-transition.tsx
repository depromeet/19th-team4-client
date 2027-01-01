import { type ReactNode, ViewTransition } from 'react';

/** 사주 결과 → 돌탑 소개 전환 타입. 결과는 가라앉고, 원석은 날아가고, 소개가 떠오른다. */
export const WISH_TRANSITION = 'wish-enter';

/** ::view-transition-* 는 CSS 로만 다룰 수 있어, 이 전환을 쓰는 화면에서만 <head> 에 한 번 싣는다. */
const WISH_TRANSITION_CSS = `
::view-transition { pointer-events: none; }
::view-transition-old(.report-sink) { animation: 520ms cubic-bezier(0.4, 0, 0.2, 1) both wish-report-sink; }
::view-transition-new(.wish-enter) { animation: 420ms ease-out 140ms both wish-fade-in; }
::view-transition-group(.wish-gem) {
  z-index: 1;
  animation-duration: 780ms;
  animation-timing-function: cubic-bezier(0.5, 0, 0.15, 1);
}
@keyframes wish-report-sink { to { opacity: 0; scale: 0.95; } }
@keyframes wish-fade-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) {
    animation-duration: 0s !important;
    animation-delay: 0s !important;
  }
}
`;

function WishTransitionStyle() {
  return (
    <style href="wish-transition" precedence="default">
      {WISH_TRANSITION_CSS}
    </style>
  );
}

/** 결과 화면의 맨 바깥(다른 DOM 보다 앞)을 감싼다. */
export function ReportExitTransition({ children }: { children: ReactNode }) {
  return (
    <>
      <WishTransitionStyle />
      <ViewTransition exit={{ [WISH_TRANSITION]: 'report-sink', default: 'none' }} default="none">
        {children}
      </ViewTransition>
    </>
  );
}

/** 돌탑 소개 화면의 맨 바깥을 감싼다. */
export function WishEnterTransition({ children }: { children: ReactNode }) {
  return (
    <>
      <WishTransitionStyle />
      <ViewTransition enter={{ [WISH_TRANSITION]: 'wish-enter', default: 'none' }} default="none">
        {children}
      </ViewTransition>
    </>
  );
}

/** 두 화면의 원석을 잇는다. 화면에 보이는 원석끼리만 날아간다. */
export function WishGemTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition name="wish-gem" share="wish-gem" default="none">
      {children}
    </ViewTransition>
  );
}
