'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';

import { Button } from '@/shared/components/ui/button';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field } from '@/shared/components/ui/field';
import { Gem } from '@/shared/components/ui/gem';
import { IconButton, type IconButtonIcon } from '@/shared/components/ui/icon-button';
import { SegmentedControl } from '@/shared/components/ui/segmented-control';
import { Switch } from '@/shared/components/ui/switch';
import { TextField } from '@/shared/components/ui/text-field';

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

  return (
    <main className="flex flex-1 flex-col gap-10 py-4 pb-10">
      <header className="flex items-center justify-between">
        <IconButton icon="back" aria-label="디버깅 메뉴로" onClick={() => router.push('/debug')} />
        <h1 className="text-title-md">공통 컴포넌트 Mock</h1>
        <span className="size-11" aria-hidden />
      </header>

      <Section title="Gem">
        <div className="flex items-end justify-center gap-6 py-6">
          <Gem width={200} />
          <Gem width={80} />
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
        </div>
      </Section>

      <Section title="Checkbox · Switch">
        <div className="flex flex-col gap-4">
          <label className="flex cursor-pointer items-center gap-3 text-body-md">
            <Checkbox checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            서비스 이용약관 동의 (필수)
          </label>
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
