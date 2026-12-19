import { render } from '@testing-library/react';
import { Activity } from 'react';
import { expect, test } from 'vitest';

import { DarkTheme } from './dark-theme';

test('Activity 로 숨으면 다크 표시를 떼고, 다시 보이면 붙인다', () => {
  const { container, rerender } = render(
    <Activity mode="visible">
      <DarkTheme />
    </Activity>,
  );
  expect(container.querySelector('[data-theme="dark"]')).not.toBeNull();

  rerender(
    <Activity mode="hidden">
      <DarkTheme />
    </Activity>,
  );
  expect(container.querySelector('[data-theme="dark"]')).toBeNull();

  rerender(
    <Activity mode="visible">
      <DarkTheme />
    </Activity>,
  );
  expect(container.querySelector('[data-theme="dark"]')).not.toBeNull();
});
