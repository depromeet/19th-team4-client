import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { MonthlyBars } from './monthly-bars';

const VALUES = [33, 38, 48, 58, 73, 90, 65, 55, 50, 28, 43, 50];

/** n월 막대와 그래프 영역 */
function barOf(month: number) {
  const column = page.getByRole('figure').element().children[month - 1]!;
  const track = column.firstElementChild as HTMLElement;
  return { bar: track.firstElementChild as HTMLElement, track };
}

const colorOf = (element: HTMLElement) => getComputedStyle(element).backgroundColor;

describe('MonthlyBars', () => {
  it('accent: 가장 높은 달만 강조색으로 칠하고, 높이는 점수 비율을 따른다', async () => {
    await render(
      <MonthlyBars aria-label="월별 흐름" values={VALUES} highlightMonth={6} tone="accent" />,
    );

    await expect.element(page.getByText('6월 90점 (가장 높음)')).toBeInTheDocument();
    const june = barOf(6);
    expect(colorOf(june.bar)).not.toBe(colorOf(barOf(5).bar));
    expect(june.bar.offsetHeight / june.track.offsetHeight).toBeCloseTo(0.9, 1);
  });

  it('cream: 가장 낮은 달을 밝게 강조하고 스크린 리더에 알린다', async () => {
    await render(
      <MonthlyBars aria-label="마음 날씨" values={VALUES} highlightMonth={10} tone="strong" />,
    );

    await expect.element(page.getByText('10월 28점 (가장 낮음)')).toBeInTheDocument();
    expect(colorOf(barOf(10).bar)).not.toBe(colorOf(barOf(9).bar));
    expect(page.getByText('10월', { exact: true }).query()).toBeNull();
  });
});
