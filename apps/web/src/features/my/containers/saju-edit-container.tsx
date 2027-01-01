'use client';

import { ApiError } from '@moun/api';
import { type MyPageSajuResponse, useGetMyPageSuspense } from '@moun/api/server';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { useRouter } from 'next/navigation';
import { type FormEvent, useEffect, useEffectEvent, useState } from 'react';
import { flushSync } from 'react-dom';

import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { StateMessage } from '@/shared/components/state-message';
import { Button } from '@/shared/components/ui/button';
import { NumberKeypad } from '@/shared/components/ui/number-keypad';
import { Toast } from '@/shared/components/ui/toast';
import { useKeyboardInset } from '@/shared/hooks/use-keyboard-inset';
import { useToast } from '@/shared/hooks/use-toast';
import { formatDateInput, formatTimeInput } from '@/shared/utils/digit-input';
import { canGoBack, guardBack } from '@/shared/utils/history';
import { type KeypadKey, pressKeypad } from '@/shared/utils/keypad';
import { EASE_OUT } from '@/shared/utils/motion';

import { SajuEditFields } from '../components/saju-edit-fields';
import { useSaveSaju } from '../hooks/use-save-saju';
import {
  getChanges,
  isValidForm,
  type SajuEditForm,
  toEditForm,
  toProfile,
} from '../utils/saju-edit';
import { markSajuSaved } from '../utils/saved-notice';

// Activity 가 보존한 입력은 뒤로/앞으로 갈 때만 이어서 쓰고, 새로 들어오면 저장된 정보로 시작한다.
export function SajuEditContainer() {
  const { bfcacheId } = useRouter();
  const {
    data: { data: myPage },
  } = useGetMyPageSuspense();
  if (!myPage?.saju) return <StateMessage title="아직 사주 정보가 없어요" />;
  return <SajuEdit key={bfcacheId} saved={myPage.saju} />;
}

function SajuEdit({ saved }: { saved: MyPageSajuResponse }) {
  const router = useRouter();
  const [form, setForm] = useState(() => toEditForm(saved));
  const [dialog, setDialog] = useState<'save' | 'leave' | null>(null);
  /** 숫자 키패드로 쓰는 중인 입력칸 */
  const [keypadInput, setKeypadInput] = useState<HTMLInputElement | null>(null);
  const [dateRejected, setDateRejected] = useState(false);
  const { toast, showToast } = useToast();
  const keyboardInset = useKeyboardInset();
  const { mutate, isPending } = useSaveSaju();

  const changes = getChanges(form, saved);
  const canSave = changes.any && isValidForm(form) && !dateRejected;

  const update = (patch: Partial<SajuEditForm>) => {
    setDateRejected(false);
    setForm((current) => ({ ...current, ...patch }));
  };
  const leave = () => {
    if (canGoBack()) router.back();
    else router.replace('/my');
  };

  const onBack = useEffectEvent(() => {
    if (isPending) return true;
    if (changes.any) setDialog('leave');
    return changes.any;
  });
  useEffect(() => guardBack(() => onBack()), []);

  const notifyOffline = () => showToast('인터넷 연결을 확인해주세요', 'offline');
  const save = () => {
    setDialog(null);
    mutate(toProfile(form, saved), {
      onSuccess: () => {
        markSajuSaved();
        leave();
      },
      onError: (error) => {
        if (!navigator.onLine) return notifyOffline();
        if (
          error instanceof ApiError &&
          error.errors?.some(({ field }) => field === 'birthDate' || field === 'calendarType')
        ) {
          setDateRejected(true);
        }
        showToast('저장하지 못했어요. 다시 시도해주세요', 'error');
      },
    });
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSave || isPending) return;
    // 확인 창이 닫힌 뒤 입력칸으로 돌아가 키패드가 다시 올라오지 않게 한다.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (!navigator.onLine) notifyOffline();
    else if (changes.birth) setDialog('save');
    else save();
  };

  const handleKeypad = (key: KeypadKey) => {
    if (!keypadInput) return;
    const isDate = keypadInput.dataset.keypadField === 'birthDate';
    const { value, selectionStart, selectionEnd } = keypadInput;
    const next = pressKeypad(
      value,
      { start: selectionStart ?? value.length, end: selectionEnd ?? value.length },
      key,
      isDate ? formatDateInput : formatTimeInput,
    );
    // 바꾼 값이 입력칸에 들어간 뒤 커서를 옮겨야, 이어서 누른 키가 알맞은 자리에 들어간다.
    flushSync(() => update(isDate ? { birthDate: next.value } : { birthTime: next.value }));
    keypadInput.setSelectionRange(next.caret, next.caret);
  };
  const showKeypad = keypadInput !== null && !keypadInput.disabled && !isPending;

  return (
    <>
      <form
        noValidate
        onSubmit={handleSubmit}
        className="flex min-h-0 flex-1 flex-col"
        // 셸이 이미 띄운 하단 safe-area 만큼은 뺀다.
        style={{
          paddingBottom: `max(0px, calc(${keyboardInset}px - env(safe-area-inset-bottom)))`,
        }}
      >
        <div
          inert={isPending}
          className="-mx-6 min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-4"
          onFocus={({ target }) =>
            setKeypadInput(
              target instanceof HTMLInputElement && target.dataset.keypadField ? target : null,
            )
          }
          onBlur={() => setKeypadInput(null)}
        >
          <SajuEditFields form={form} onChange={update} dateRejected={dateRejected} />
        </div>
        <div
          className="relative -mx-2 pt-2 pb-4"
          // 키패드가 내려가며 버튼이 움직이면 누르지 못하므로 포커스를 지킨다.
          onMouseDown={(event) => event.preventDefault()}
        >
          {toast && (
            <div className="absolute inset-x-0 bottom-full mb-3.5">
              <Toast variant={toast.variant}>{toast.message}</Toast>
            </div>
          )}
          <Button type="submit" disabled={!canSave} loading={isPending}>
            저장
          </Button>
        </div>
        <AnimatePresence initial={false}>
          {showKeypad && (
            <m.div
              key="keypad"
              className="-mx-6 -mb-[env(safe-area-inset-bottom)] shrink-0 overflow-hidden"
              initial={{ height: 0 }}
              animate={{ height: 'auto' }}
              exit={{ height: 0 }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              // 누른 칸이 가려졌으면 저장 버튼 바로 위까지 올린다.
              onAnimationComplete={() =>
                keypadInput?.closest('.scroll-my-2')?.scrollIntoView({ block: 'nearest' })
              }
            >
              <NumberKeypad onKey={handleKeypad} />
            </m.div>
          )}
        </AnimatePresence>
      </form>

      <ConfirmDialog
        open={dialog === 'save'}
        onClose={() => setDialog(null)}
        title="사주 정보를 바꿀까요?"
        description={'바꾼 정보로 사주 풀이를 새로 만들어요.\n쌓은 돌과 기록은 그대로 남아요.'}
        confirmLabel="바꾸기"
        onConfirm={save}
        pending={false}
        error={null}
      />
      <ConfirmDialog
        open={dialog === 'leave'}
        onClose={() => setDialog(null)}
        title="저장하지 않고 나갈까요?"
        description={'바꾼 내용은 사라지고\n원래 정보가 그대로 남아요.'}
        cancelLabel="나가기"
        onCancel={leave}
        confirmLabel="계속 수정"
        onConfirm={() => setDialog(null)}
        pending={false}
        error={null}
      />
    </>
  );
}
