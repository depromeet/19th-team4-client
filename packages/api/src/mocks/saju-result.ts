import type { SajuAnalysisResult, YearFlowResult } from '../server/__generated__/model';

const pillar = { stem: 'IM', branch: 'JA' } as const;
const flow: YearFlowResult = {
  year: 2026,
  flowScore: 64,
  monthlyScores: [75, 70, 60, 65, 55, 48, 53, 43, 33, 13, 28, 38],
  quarterScores: [69, 56, 43, 26],
  bestMonth: 1,
  lowestMonth: 10,
  bestPeriod: { startMonth: 1, endMonth: 3 },
  lowestPeriod: { startMonth: 9, endMonth: 11 },
  ganji: pillar,
};

export const sajuResult: SajuAnalysisResult = {
  calculation: {
    engines: {},
    pillars: { year: pillar, month: pillar, day: pillar },
    dayMaster: 'IM',
    fiveElements: { WATER: 3, EARTH: 1, WOOD: 2, METAL: 2 },
    lackingElement: 'FIRE',
    pastYear: flow,
    targetYear: {
      ...flow,
      year: 2027,
      flowScore: 82,
      monthlyScores: [33, 38, 48, 58, 73, 90, 65, 55, 50, 28, 43, 50],
      quarterScores: [40, 74, 57, 40],
      bestMonth: 6,
      bestPeriod: { startMonth: 4, endMonth: 6 },
    },
  },
  gem: {
    title: '조용히 오래 준비하는 물의 돌',
    summary: '준비해 온 일을 차근차근 꺼내 보일 때예요.',
  },
  cards: {
    pastYear: {
      title: '많이 버거웠죠',
      description: '잘해 온 일을 스스로 알아주는 시간이 필요했어요.',
    },
    basic: {
      personality: '깊이 생각하고 오래 준비해요.',
      strength: '한 번 정한 일은 끝까지 해요.',
      challenge: '준비한 걸 꺼내 보이는 일이 서툴러요.',
      impression: '차분하고 믿음직한 사람으로 보여요.',
    },
    targetYear: {
      summary: '준비해 온 것이 결과로 이어지는 해예요.',
      motto: '자리 잡기',
      firstHalf: '기회가 오면 적극적으로 지원해 보세요.',
      secondHalf: '새로 얻은 자리에 뿌리를 내려요.',
      changeFromPastYear: '막혀 있던 일에 움직임이 생겨요.',
    },
    concern: {
      overview: '준비해 온 일을 차근차근 보여주기 좋은 때예요.',
      quarterlyGuidance: [
        '계획을 세워요.',
        '지원해 봐요.',
        '경험을 쌓아요.',
        '배운 점을 정리해요.',
      ],
      pursue: '꾸준히 지원하는 일을 먼저 해요.',
      avoid: '한 번의 결과로 모든 걸 판단하지 않아요.',
    },
    lackingElement: {
      effect: '행동으로 옮기는 속도를 내는 데 도움이 돼요.',
      action: '오늘 할 일 하나를 적고 바로 시작해 보세요.',
    },
  },
  wishSuggestions: {
    main: [
      '상반기 안에 원하는 회사 합격하기',
      '3월 전에 서류 합격 3곳 받기',
      '면접에서 준비한 만큼 말하기',
    ],
    more: ['첫 면접 보러 가기', '포트폴리오 완성하기', '자격증 하나 따기'],
  },
};
