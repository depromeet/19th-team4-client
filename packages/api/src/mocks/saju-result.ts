import type { SajuAnalysisResult, YearFlowResult } from '../server/__generated__/model';

const pillar = { stem: 'IM', branch: 'JA' } as const;
const flow: YearFlowResult = {
  year: 2026,
  flowScore: null,
  monthlyScores: [75, 70, 60, 65, 55, 48, 53, 43, 33, 13, 28, 38],
  quarterScores: [69, 56, 43, 26],
  bestMonth: 1,
  lowestMonth: 10,
  bestPeriod: { startMonth: 1, endMonth: 3 },
  lowestPeriod: { startMonth: 9, endMonth: 11 },
  ganji: pillar,
};

const quarters = [
  { name: '다지는 시기', guidance: '포트폴리오를 한 번 더 다듬기 좋아요' },
  { name: '열리는 시기', guidance: '면접운이 가장 강해요. 크게 한 걸음 나아가요' },
  { name: '적응하는 시기', guidance: '새 자리에서 기반을 다져요' },
  { name: '숨 고르는 시기', guidance: '충동적인 이직 고민은 잠시 미뤄요' },
];
const effects: [string, ...string[]] = [
  '준비한 만큼 말로 꺼내기가 어려울 수 있어요',
  '좋은 기회 앞에서 망설이기 쉬워요',
  '한 만큼 인정받지 못한다고 느끼기 쉬워요',
];
const remedy = {
  color: '빨강 · 주황 작은 소품',
  time: '오전 11시 ~ 오후 1시',
  action: '먼저 한 마디 꺼내기',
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
    summary: '2027년엔 준비한 게 드디어 빛을 봐요.',
  },
  cards: {
    pastYear: {
      title: '2026년, 많이 버거웠죠',
      description:
        '서류에서 몇 번 미끄러지며 스스로를 의심한 해였어요. 잘하고 있는데도 결과가 따라오지 않아 더 지쳤을 거예요.',
      lowestMonthNote:
        '특히 10월엔 유독 마음이 복잡한 밤이 많았어요. 그래도 그때 버틴 시간이 돌에 단단한 결을 남겼어요.',
      energyTitle: '누르는 기운이 컸던 해예요',
      incomingEnergy: {
        name: '누르는 쇠의 기운',
        description:
          '올해는 평가와 압박을 뜻하는 쇠가 강하게 들어왔어요. 쇠는 물을 낳기도 하지만, 너무 많으면 물을 무겁게 가라앉혀요. 계속 누군가에게 평가받는 느낌이 들었던 이유예요.',
      },
    },
    basic: {
      title: '그건 하늘님이 원래 깊은 물이라서예요',
      personality: '물은 먼저 소리 내지 않아요. 안으로 깊어지는 대신, 바깥에선 잘 보이지 않죠.',
      traits: [
        { text: '깊이 생각하고 오래 준비해요', isCore: false },
        { text: '한번 정하면 끝까지 가요', isCore: false },
        { text: '준비한 걸 드러내는 게 서툴러요', isCore: true },
      ],
      traitsConclusion:
        '그래서 준비는 끝났는데, 보여줄 타이밍을 자꾸 놓쳤던 거예요. 하늘님 탓이 아니라 원래 그런 결이에요.',
      dayMasterName: '깊고 넓은 바다, 임수',
      dayMasterDescription:
        '작은 개울이 아니라 넓고 깊은 바다예요. 많이 담을 수 있는 대신, 한 번 움직이려면 시간이 걸려요. 쉽게 휩쓸리지 않는 단단함이 여기서 나와요.',
      strengths: ['깊은 집중력', '끝까지 가는 끈기', '믿음직한 태도'],
      weaknesses: ['먼저 드러내기', '빠른 결정', '도움 요청하기'],
      impression: '차분하고 믿음직한데, 속은 잘 모르겠어.',
      impressionNote: '그래서 하늘님이 얼마나 준비했는지, 주변은 생각보다 잘 몰라요.',
      strength: '한 번 정한 일은 끝까지 해요.',
      challenge: '준비한 걸 꺼내 보이는 일이 서툴러요.',
    },
    targetYear: {
      summary: '준비해 온 것이 결과로 이어지는 해예요.',
      motto: '자리 잡기',
      description: '올해 쌓아둔 것들이 내년엔 드디어 자리를 찾아가요. 흐름이 하늘님 편이에요.',
      incomingEnergy: {
        name: '길을 내는 나무의 기운',
        description:
          '물은 나무를 키우고, 나무는 물이 흘러갈 길이 돼요. 고여 있던 하늘님의 물이 드디어 쓰일 곳을 찾는 해예요.',
      },
      firstHalf: '기회가 몰려와요. 망설이지 말고 지원하세요.',
      secondHalf: '새로 얻은 자리에서 뿌리를 내려요.',
      firstHalfFlow: {
        title: '열리고 움직여요',
        description: '기회가 몰려와요. 망설이지 말고 지원하세요.',
      },
      secondHalfFlow: { title: '자리를 다져요', description: '새로 얻은 자리에서 뿌리를 내려요.' },
      changes: [
        { aspect: 'FLOW', from: '막혀 있던', to: '열리는' },
        { aspect: 'PEOPLE', from: '혼자 버티던', to: '연결되는' },
        { aspect: 'MIND', from: '나를 의심하던', to: '확신이 생기는' },
      ],
      changeFromPastYear: '막혀 있던 일에 움직임이 생겨요.',
    },
    concern: {
      title: '2027년엔 자리가 하늘님을 찾아와요',
      overview:
        '물은 그릇을 만나야 모양이 생겨요. 내년엔 하늘님을 담아줄 자리가 나타나는 흐름이에요.',
      quarters,
      quarterlyGuidance: quarters.map(({ guidance }) => guidance),
      pursue: '글·기획처럼 깊이 파고드는 일',
      avoid: '완벽해질 때까지 지원을 미루기',
      pursueItems: [
        '글·기획처럼 깊이 파고드는 일',
        '아는 사람의 추천으로 열리는 문',
        '작은 팀에서 맡는 큰 역할',
      ],
      avoidItems: [
        '완벽해질 때까지 지원을 미루기',
        '10월의 충동적인 이직',
        '혼자 다 끌어안고 버티기',
      ],
      timing: {
        label: '취업운이 열리는 때',
        periods: [{ startMonth: 4, endMonth: 6 }],
      },
    },
    lackingElement: {
      meaning:
        '불은 드러내는 힘이에요. 준비한 걸 보여주는 순간마다 불이 필요한데, 그게 비어 있어요.',
      effects,
      remedy,
      effect: effects[0],
      action: remedy.action,
    },
  },
  wishSuggestions: {
    main: [
      '상반기 안에 최종 합격하기',
      '3월 전에 서류 합격 3곳 받기',
      '면접에서 준비한 만큼 말하기',
    ],
    more: [],
  },
  notices: [],
};
