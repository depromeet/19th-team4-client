import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useId } from 'react';

import { Switch } from '@/shared/components/ui/switch';

import chevronRight from '../assets/chevron-right.svg';

const LABEL_CLASS = 'text-title-sm font-medium';
const CAPTION_CLASS = 'text-body-sm text-label-alternative';

export function MenuGroup({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId}>
      <h2 id={titleId} className={`mb-1.5 ${CAPTION_CLASS}`}>
        {title}
      </h2>
      <ul role="list">{children}</ul>
    </section>
  );
}

type MenuLinkRowProps<T extends string> = {
  label: string;
  href: Route<T>;
  value?: string;
};

export function MenuLinkRow<T extends string>({ label, href, value }: MenuLinkRowProps<T>) {
  return (
    <li>
      <Link href={href} className="flex items-center gap-3 py-3.5 active:opacity-70">
        <span className={`min-w-0 flex-1 ${LABEL_CLASS}`}>{label}</span>
        {value && <span className="text-body-md text-label-alternative">{value}</span>}
        <Image src={chevronRight} alt="" width={24} height={24} />
      </Link>
    </li>
  );
}

type SwitchRowProps = {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
};

export function SwitchRow({
  label,
  description,
  checked,
  disabled,
  onCheckedChange,
}: SwitchRowProps) {
  const id = useId();
  return (
    <li className="flex items-center gap-3 py-3.5">
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span id={`${id}-label`} className={LABEL_CLASS}>
          {label}
        </span>
        <span id={`${id}-description`} className={`font-normal ${CAPTION_CLASS}`}>
          {description}
        </span>
      </div>
      <Switch
        aria-labelledby={`${id}-label`}
        aria-describedby={`${id}-description`}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onCheckedChange}
      />
    </li>
  );
}
