'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';

import { ConfirmDialog } from '@/shared/components/confirm-dialog';
import { STATE_PRESETS, StateMessage, StateMessageButton } from '@/shared/components/state-message';
import { AgreeRow } from '@/shared/components/ui/agree-row';
import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field } from '@/shared/components/ui/field';
import { Stone } from '@/shared/components/ui/stone';
import { IconButton, type IconButtonIcon } from '@/shared/components/ui/icon-button';
import { InlineBanner } from '@/shared/components/ui/inline-banner';
import { MissionCard } from '@/shared/components/ui/mission-card';
import { OptionCard } from '@/shared/components/ui/option-card';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { SocialLoginButton } from '@/shared/components/ui/social-login-button';
import { Switch } from '@/shared/components/ui/switch';
import { TextField } from '@/shared/components/ui/text-field';
import { Toast } from '@/shared/components/ui/toast';

const ICONS: ReadonlyArray<{ icon: IconButtonIcon; label: string }> = [
  { icon: 'back', label: '뒤로' },
  { icon: 'close', label: '닫기' },
  { icon: 'share', label: '공유' },
  { icon: 'reroll', label: '다시 뽑기' },
  { icon: 'mypage', label: '마이페이지' },
];

const GENDER_OPTIONS = [
  { value: 'female', label: '여자' },
  { value: 'male', label: '남자' },
] as const;

const CALENDAR_OPTIONS = [
  { value: 'solar', label: '양력' },
  { value: 'lunar', label: '음력' },
] as const;

type Gender = (typeof GENDER_OPTIONS)[number]['value'];
type Calendar = (typeof CALENDAR_OPTIONS)[number]['value'];

/** 공통 컴포넌트를 직접 눌러보며 확인하는 Mock 화면 */
export function ComponentShowcase() {
  const router = useRouter();
  const [name, setName] = useState('김하늘');
  const [birth, setBirth] = useState('2001.01.18');
  const [calendar, setCalendar] = useState<Calendar>('solar');
  const [gender, setGender] = useState<Gender | null>('female');
  const [agreed, setAgreed] = useState(false);
  const [notification, setNotification] = useState(false);
  const [lastAction, setLastAction] = useState('-');
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <main className="flex flex-1 flex-col gap-10 py-4 pb-10">
      <header className="flex items-center justify-between">
        <IconButton icon="back" aria-label="디버깅 메뉴로" onClick={() => router.push('/debug')} />
        <h1 className="text-title-md">공통 컴포넌트 Mock</h1>
        <span className="size-11" aria-hidden />
      </header>

      <Section title="Stone">
        <div className="flex flex-wrap items-end justify-center gap-6 py-6">
          <Stone type="gem" className="w-28" />
          <Stone type="foundation" className="w-28" />
          <Stone type="mission" className="w-28" />
        </div>
      </Section>

      <Section title="IconButton">
        <div className="flex flex-wrap gap-3">
          {ICONS.map(({ icon, label }) => (
            <IconButton
              key={icon}
              icon={icon}
              aria-label={label}
              onClick={() => setLastAction(`IconButton: ${label}`)}
            />
          ))}
        </div>
      </Section>

      <Section title="Button">
        <div className="flex flex-col gap-3">
          <Button onClick={() => setLastAction('Button: main')}>다음</Button>
          <Button disabled>비활성 (disabled)</Button>
          <Button variant="sub" onClick={() => setLastAction('Button: sub')}>
            기록 없이 돌 받기
          </Button>
          <SocialLoginButton provider="naver" />
          <SocialLoginButton provider="kakao" />
          <SocialLoginButton provider="apple" />
        </div>
      </Section>

      <Section title="Field · TextField · SegmentedControl">
        <div className="flex flex-col gap-4.5">
          <Field label="생년월일" htmlFor="mock-birth">
            <TextField
              id="mock-birth"
              inputMode="numeric"
              placeholder="YYYY.MM.DD"
              value={birth}
              onChange={(event) => setBirth(event.target.value)}
              trailing={
                <SegmentedControl
                  variant="segment"
                  aria-label="양력 음력"
                  options={CALENDAR_OPTIONS}
                  value={calendar}
                  onChange={setCalendar}
                />
              }
            />
          </Field>
          <Field label="성별">
            <SegmentedControl
              aria-label="성별"
              options={GENDER_OPTIONS}
              value={gender}
              onChange={setGender}
            />
          </Field>
          <Field label="이름" htmlFor="mock-name">
            <TextField
              id="mock-name"
              placeholder="이름을 입력해 주세요"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onClear={() => setName('')}
            />
          </Field>
          <Field label="이름 (Error)" htmlFor="mock-name-error">
            <TextField
              id="mock-name-error"
              value="김하늘!"
              readOnly
              aria-invalid
              onClear={() => {}}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2.5">
            <OptionCard title="직장·취업" description="지금 이 길이 맞을까" />
            <OptionCard selected title="연애·인연" description="그 사람과 이어질까" />
          </div>
        </div>
      </Section>

      <Section title="Checkbox · Switch">
        <div className="flex flex-col gap-4">
          <label className="flex cursor-pointer items-center gap-3 text-body-md">
            <Checkbox checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            서비스 이용약관 동의 (필수)
          </label>
          <AgreeRow
            all
            label="전체 이용약관에 동의합니다."
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <AgreeRow
            label="서비스 이용약관 동의 (필수)"
            checked={agreed}
            onChange={(event) => setAgreed(event.target.checked)}
          />
          <AgreeRow label="마케팅 정보 수신 동의 (선택)" />
          <div className="flex items-center justify-between text-body-md">
            <span id="mock-notification">알림 받기</span>
            <Switch
              aria-labelledby="mock-notification"
              checked={notification}
              onCheckedChange={setNotification}
            />
          </div>
        </div>
      </Section>

      <Section title="Toast, InlineBanner">
        <div className="flex flex-col gap-3">
          <Toast>알림 시간은 설정에서 바꿀 수 있어요</Toast>
          <Toast variant="error">잠시 후 다시 시도해주세요</Toast>
          <Toast variant="offline">인터넷 연결을 확인해주세요</Toast>
          <InlineBanner onClick={() => setLastAction('InlineBanner: retry')}>
            운세를 불러오지 못했어요. 탭해서 다시 시도
          </InlineBanner>
          <InlineBanner variant="offline">
            오프라인 상태예요. 마지막으로 받은 운세를 보여드려요
          </InlineBanner>
        </div>
      </Section>

      <Section title="MissionCard, Skeleton">
        <div className="flex flex-col gap-3">
          <MissionCard title="책상에 초록 물건 하나 두기" badge="木" onAction={() => {}} />
          <MissionCard
            state="locked"
            label="내일의 개운 법"
            title="내일 오전 12시에 열려요"
            onAction={() => {}}
          />
          <MissionCard state="error" title="개운법을 불러오지 못했어요" onAction={() => {}} />
          <Skeleton />
          <Skeleton variant="card" />
          <Skeleton variant="mission" />
        </div>
      </Section>

      <Section title="State View, Dialog">
        {(['network', 'server', 'timeout'] as const).map((type) => (
          <StateMessage
            key={type}
            className="py-6"
            {...STATE_PRESETS[type]}
            action={<StateMessageButton>다시 시도</StateMessageButton>}
          />
        ))}
        <Button variant="sub" onClick={() => setDialogOpen(true)}>
          Dialog 열기
        </Button>
        <ConfirmDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="개운법을 다시 뽑을까요?"
          description={'오늘 다시 뽑기는 1회만 가능해요.\n지금 개운법은 사라져요.'}
          confirmLabel="다시 뽑기"
          onConfirm={() => setDialogOpen(false)}
          pending={false}
          error={null}
        />
      </Section>

      <Section title="현재 상태">
        <pre className="overflow-x-auto rounded-16 bg-background-card p-4 text-body-sm text-label-alternative">
          {JSON.stringify(
            { name, birth, calendar, gender, agreed, notification, lastAction },
            null,
            2,
          )}
        </pre>
      </Section>
    </main>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-body-sm font-semibold tracking-wide text-label-assistive uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}
