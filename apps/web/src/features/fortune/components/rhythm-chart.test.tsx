import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { RhythmChart } from './rhythm-chart';

vi.mock('@/features/fortune/hooks/use-now-minutes', () => ({ useNowMinutes: () => 14 * 60 }));

const rhythm = [35, 60, 82, 70, 45, 30];

test('6구간 라벨을 보여 주고, 지금이 속한 구간만 강조한다', () => {
  render(<RhythmChart rhythm={rhythm} />);

  expect(screen.getByRole('img', { name: '시간대별 운세 그래프' })).toBeInTheDocument();
  expect(screen.getByText('지금')).toBeInTheDocument();
  for (const label of ['새벽', '아침', '오전', '낮', '저녁', '밤']) {
    expect(screen.getByText(label)).toBeInTheDocument();
  }
  expect(screen.getByText('낮')).toHaveAttribute('aria-current', 'time');
  expect(screen.getByText('오전')).not.toHaveAttribute('aria-current');
});
