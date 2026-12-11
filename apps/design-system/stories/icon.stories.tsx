import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon, type IconName } from '@/shared/components/ui/icon';

import { Examples, Example } from './examples';

const meta = { title: 'Assets/Icon' } satisfies Meta;
export default meta;

const names: IconName[] = [
  'back',
  'close',
  'check',
  'plus',
  'bell',
  'user',
  'refresh',
  'arrow-up',
  'stack',
  'chevron-right',
  'chevron-down',
  'lock',
  'share',
  'exclamation-circle',
];

function IconRow({ size }: { size: 18 | 20 | 24 }) {
  return (
    <ul className="grid grid-cols-3 gap-2.5">
      {names.map((name) => (
        <li key={name} className="flex flex-col items-center gap-1 py-1 text-center">
          <Icon name={name} size={size} />
          <span className="text-caption text-label-alternative">{name}</span>
        </li>
      ))}
    </ul>
  );
}

export const States: StoryObj = {
  render: () => (
    <Examples title="Icon">
      {([24, 20, 18] as const).map((size) => (
        <Example key={size} label={`${size} px`}>
          <IconRow size={size} />
        </Example>
      ))}
    </Examples>
  ),
};
