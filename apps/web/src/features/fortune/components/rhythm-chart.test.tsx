import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { TIME_SEGMENTS } from '@/features/fortune/constants';
import { useNowMinutes } from '@/features/fortune/hooks/use-now-minutes';

import { RhythmChart } from './rhythm-chart';

vi.mock('@/features/fortune/hooks/use-now-minutes');

const rhythm = TIME_SEGMENTS.map(({ start, end }, index) => ({ start, end, score: index * 10 }));

test.each([
  [0, 0],
  [6 * 60 - 1, 0],
  [6 * 60, 10],
  [9 * 60, 20],
  [12 * 60, 30],
  [17 * 60 - 1, 30],
  [17 * 60, 40],
  [21 * 60, 50],
  [24 * 60 - 1, 50],
])('서울 자정부터 %i분에 해당하는 구간의 %i점을 보여 준다', (minutes, score) => {
  vi.mocked(useNowMinutes).mockReturnValue(minutes);
  render(<RhythmChart rhythm={rhythm} />);

  expect(
    screen.getByRole('img', { name: `시간대별 운세 그래프, 지금 ${score}점` }),
  ).toBeInTheDocument();
  expect(screen.getByText(`${score}점`)).toBeInTheDocument();
});

test('24시간 축에서 오전 6시를 하루의 1/4 지점에 표시한다', () => {
  vi.mocked(useNowMinutes).mockReturnValue(6 * 60);
  const { container } = render(<RhythmChart rhythm={rhythm} />);

  const labels = [...container.querySelectorAll('text')];
  expect(labels.map((label) => label.textContent)).toEqual(['12시', '6시', '12시', '6시']);
  expect(container.querySelector('circle')).toHaveAttribute('cx', '25%');
});
