import { sajuResult, sajuResultWithoutProposedFields } from '@moun/api/mocks/saju-result';

import { toResultView } from './result-view';

const now = new Date('2026-12-01');

describe('toResultView', () => {
  it('Figma 예시와 같은 문장을 만든다', () => {
    const view = toResultView(sajuResult, now);
    expect(view.intro.eyebrow).toBe('하늘님의 중심 기운은 신금');
    expect(view.overview).toMatchObject({
      eyebrow: '내년 취업운 한눈에 보기',
      title: '취업이 고민이시군요.\n전체 흐름부터 볼게요',
      best: [
        { month: 3, label: '3월' },
        { month: 12, label: '12월' },
      ],
      rest: { label: '8–10월' },
      lines: [
        { text: '내년 운세 참고 점수는 60점이에요.', highlight: '60점' },
        { text: '부족한 기운은 물과 나무예요.', highlight: '물과 나무' },
      ],
    });
    expect(view.pastEnergy.eyebrow).toBe('올해의 기운 · 병오년');
    expect(view.keyword.lines[0]).toEqual({ text: '운세 참고 점수가 올해보다 4점 올라요.' });
    expect(view.topThree.items.map(({ period }) => period)).toEqual([
      '3월, 12월',
      '4–7월',
      '8–10월',
    ]);
    expect(view.tones).toEqual({ pastEnergy: 'FIRE', dayMaster: 'METAL', neededEnergy: 'WATER' });
  });

  it.each([
    [50, '10점 올라요'],
    [70, '10점 내려요'],
    [60, '올해와 같아요'],
  ])('올해 점수가 %d점이면 내년 60점을 「%s」로 적는다', (flowScore, text) => {
    const { calculation } = sajuResult;
    const result = {
      ...sajuResult,
      calculation: { ...calculation, pastYear: { ...calculation.pastYear, flowScore } },
    };
    expect(toResultView(result, now).keyword.lines[0]!.text).toContain(text);
  });

  it('서버가 아직 보내지 않는 값은 필드 이름을 그대로 보여준다', () => {
    const view = toResultView(sajuResultWithoutProposedFields, now);
    expect(view.intro).toMatchObject({
      title: 'screens.intro.title',
      sentence: 'screens.intro.sentence',
    });
    expect(view.keyword.from).toEqual({
      label: '올해',
      score: null,
      fieldName: 'calculation.pastYear.flowScore',
    });
    expect(view.changes.items[1]).toEqual({
      label: 'screens.changes[1].label',
      from: 'screens.changes[1].from',
      to: 'screens.changes[1].to',
    });
    expect(view.dayMaster.lines.map(({ text }) => text)).toContain(
      'screens.dayMaster.sentences[0].text',
    );
    expect(view.stones.mine).toEqual({ src: null, fieldName: 'stones.mine.imageUrl' });
    expect(view.chapters.topThree).toBe('concernCategory');
  });
});
