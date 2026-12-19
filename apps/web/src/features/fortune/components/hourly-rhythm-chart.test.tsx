import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { HourlyRhythmChart } from './hourly-rhythm-chart';

vi.mock('@/features/fortune/hooks/use-now-minutes', () => ({ useNowMinutes: () => 14 * 60 }));

const rhythm = Array.from({ length: 12 }, (_, i) => ({ hour: i * 2, score: 50 + i }));

test('지금 시각의 2시간 구간 점수를 칩에 보여 주고, 지금이 속한 6시간 라벨만 강조한다', () => {
  const { container } = render(<HourlyRhythmChart rhythm={rhythm} />);

  // 14시는 14~16시 구간(7번째)
  expect(screen.getByRole('img', { name: '시간대별 운세 그래프, 지금 57점' })).toBeInTheDocument();
  expect(screen.getByText('57점')).toBeInTheDocument();
  const labels = [...container.querySelectorAll('text')];
  expect(labels.map((label) => label.textContent)).toEqual(['12시', '6시', '12시', '6시']);
  expect(labels.map((label) => label.classList.contains('fill-accent-strong'))).toEqual([
    false,
    false,
    true,
    false,
  ]);
});
