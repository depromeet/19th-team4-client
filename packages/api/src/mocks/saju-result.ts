import type { SajuAnalysisResult, YearFlowResult } from '../server/__generated__/model';

const SAMPLE_STONES = '/images/stone/sample';

/** Figma 「사주 결과 · 화면 흐름」(2242:18058)의 예시 인물 */
const pastYear: YearFlowResult = {
  year: 2026,
  flowScore: 56,
  monthlyScores: [30, 48, 52, 55, 72, 74, 58, 50, 47, 30, 52, 56],
  quarterScores: [43, 67, 52, 46],
  bestMonth: 6,
  lowestMonth: 1,
  bestPeriod: { startMonth: 5, endMonth: 6 },
  lowestPeriod: { startMonth: 1, endMonth: 3 },
  ganji: { stem: 'BYEONG', branch: 'O' },
  lowMonths: [1, 10],
};
const targetYear: YearFlowResult = {
  year: 2027,
  flowScore: 60,
  monthlyScores: [62, 78, 86, 78, 61, 53, 46, 37, 34, 46, 74, 90],
  quarterScores: [73, 62, 40, 71],
  bestMonth: 12,
  lowestMonth: 9,
  bestPeriod: { startMonth: 2, endMonth: 4 },
  lowestPeriod: { startMonth: 7, endMonth: 9 },
  ganji: { stem: 'JEONG', branch: 'MI' },
  bestMonths: [3, 12],
  restPeriod: { startMonth: 8, endMonth: 10 },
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
    pillars: {
      year: { stem: 'MU', branch: 'IN' },
      month: { stem: 'GI', branch: 'MI' },
      day: { stem: 'SIN', branch: 'CHUK' },
    },
    dayMaster: 'SIN',
    fiveElements: { FIRE: 1, EARTH: 4, METAL: 3 },
    lackingElement: 'WATER',
    lackingElements: ['WATER', 'WOOD'],
    pastYear,
    targetYear,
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
  concernCategory: 'CAREER',
  formOfAddress: '하늘님',
  stones: {
    mine: { stem: 'SIN', assetNo: 73, imageUrl: `${SAMPLE_STONES}/metal.webp` },
    needed: [
      { element: 'WATER', stem: 'IM', assetNo: 90, imageUrl: `${SAMPLE_STONES}/water.webp` },
      { element: 'WOOD', stem: 'EUL', assetNo: 20, imageUrl: `${SAMPLE_STONES}/wood.webp` },
    ],
    pastYear: { stem: 'BYEONG', assetNo: 25, imageUrl: `${SAMPLE_STONES}/fire.webp` },
    targetYear: [
      { stem: 'JEONG', assetNo: 40, imageUrl: `${SAMPLE_STONES}/fire-yin.webp` },
      { stem: 'GI', assetNo: 52, imageUrl: `${SAMPLE_STONES}/earth.webp` },
    ],
  },
  screens: {
    intro: {
      title: '흙 속에 묻힌\n하얀 보석이에요',
      sentence: '내년은 준비한 걸 꺼내 볼 해예요.',
    },
    pastMonths: {
      title: '올해, 계속 평가받는 기분이었죠',
      sentences: [
        {
          text: '1월과 10월은 생각이 많아지기 쉬운 흙의 기운이 겹친 달이에요.',
          highlight: '흙의 기운이 겹친 달',
        },
        {
          text: '5–6월은 비교적 순조로운 시기로 풀이돼요.',
          highlight: '비교적 순조로운 시기',
        },
      ],
    },
    pastEnergy: {
      title: '누르는 기운이 컸던 해예요',
      elements: [{ element: 'FIRE', meaning: '직장과 평가' }],
      sentences: [
        { text: '병오년은 불의 기운이 강한 해예요.', highlight: null },
        {
          text: '결과를 기다리는 일이 더 길게 느껴졌을 수 있어요.',
          highlight: '결과를 기다리는 일',
        },
      ],
    },
    keyword: {
      title: '준비에서 실전으로',
      sentence: {
        text: '오래 준비한 것을 실전으로 옮겨볼 만한 흐름이에요.',
        highlight: '실전으로 옮겨볼 만한 흐름',
      },
    },
    targetEnergy: {
      title: null,
      elements: [
        { element: 'FIRE', meaning: '직장과 평가' },
        { element: 'EARTH', meaning: '배움과 생각' },
      ],
      sentences: [
        { text: '정미년은 불과 흙의 기운이 함께 들어오는 해예요.', highlight: null },
        {
          text: '맡은 일을 배워가며 내 것으로 만들기 좋은 흐름이에요.',
          highlight: '내 것으로 만들기 좋은 흐름',
        },
      ],
    },
    changes: [
      { label: '지원', from: '완벽해지면 하기', to: '먼저 해보기' },
      { label: '사람', from: '혼자 준비하기', to: '피드백 받기' },
      { label: '목표', from: '막연하게 고민하기', to: '하나로 정하기' },
    ],
    topThree: [
      {
        periods: [
          { startMonth: 3, endMonth: 3 },
          { startMonth: 12, endMonth: 12 },
        ],
        action: '지원을 몰아서 해보세요',
      },
      { periods: [{ startMonth: 4, endMonth: 7 }], action: '맡은 역할을 넓혀 보세요' },
      { periods: [{ startMonth: 8, endMonth: 10 }], action: '큰 결정은 잠시 미뤄요' },
    ],
    fit: {
      title: '기준이 분명한 곳이\n잘 맞아요',
      fits: [
        '기준과 체계가 잡혀 있는 조직',
        '내 의견이 결정까지 이어지는 팀',
        '맡은 범위가 분명한 역할',
      ],
      cautions: [
        '감각만으로 평가받는 자리',
        '맡은 일이 자주 바뀌는 역할',
        '완벽해질 때까지 지원 미루기',
      ],
    },
    dayMaster: {
      title: '완성될 때까지 혼자 다듬는 편인가요?',
      sentences: [
        { text: '신금은 작고 단단한 보석에 비유돼요.', highlight: null },
        { text: '한 가지를 깊게 파고들고, 맡은 일은 끝까지 챙겨요.', highlight: null },
        { text: '대신 보여주기까지 오래 걸려요.', highlight: '보여주기까지 오래' },
      ],
    },
    impression: {
      title: '꼼꼼하고 믿음직한 사람으로 보여요',
      traits: [
        { label: '꼼꼼함', visibility: 92 },
        { label: '책임감', visibility: 84 },
        { label: '진행 상황', visibility: 30 },
      ],
      sentences: [
        { text: '다만 어디까지 했는지 잘 안 보일 때가 있어요.', highlight: null },
        {
          text: '다 끝내기 전에 중간에 한번 보여주세요.',
          highlight: '중간에 한번 보여주세요',
        },
      ],
    },
    neededEnergy: {
      title: '흙은 많고, 물은 부족한 사주예요',
      sentences: [
        { text: '그래서 균형을 맞추려면 물의 기운이 필요해요.', highlight: null },
        {
          text: '물은 준비한 것을 밖으로 꺼내도록 돕는 기운이에요.',
          highlight: '밖으로 꺼내도록 돕는 기운',
        },
      ],
    },
    remedy: {
      actions: ['만든 것 하나 보여주기', '물가를 따라 10분 걷기', '물 한 잔 천천히 마시기'],
      reason: {
        text: '물은 속에 있는 것을 꺼내는 기운이라 이 행동을 골랐어요.',
        highlight: '속에 있는 것을 꺼내는 기운',
      },
    },
  },
};

/** 새 결과 화면의 필드가 아직 없는 지금 서버의 응답. 화면에는 빠진 필드의 이름이 그대로 보인다. */
export const sajuResultWithoutProposedFields: SajuAnalysisResult = {
  calculation: {
    ...sajuResult.calculation,
    lackingElements: undefined,
    pastYear: { ...pastYear, flowScore: null, lowMonths: undefined },
    targetYear: { ...targetYear, bestMonths: undefined, restPeriod: undefined },
  },
  gem: sajuResult.gem,
  cards: sajuResult.cards,
  wishSuggestions: sajuResult.wishSuggestions,
  notices: sajuResult.notices,
};
