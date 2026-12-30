import type { Element } from '@moun/api';
import type {
  CalculationResultDayMaster,
  ElementMeaning,
  HighlightedText,
  MonthPeriod,
  PillarResult,
  ResultStone,
  SajuAnalysisResult,
} from '@moun/api/server';

import { ELEMENT_NAME, withParticle } from '@/shared/utils/element';

import type { CardKey } from './cards';
import { monthPeriod } from './month-period';
import { CONCERN_LABEL } from './topic';
import { yearLabel } from './year-label';

/** 본문 한 문장. highlight 는 형광펜을 칠할 부분이다. */
export type Line = { text: string; highlight?: string };

export type StoneView = { src: string | null; fieldName: string };

export type ResultView = ReturnType<typeof toResultView>;

type Stem = CalculationResultDayMaster;

const STEMS: Record<Stem, { name: string; element: Element }> = {
  GAP: { name: '갑', element: 'WOOD' },
  EUL: { name: '을', element: 'WOOD' },
  BYEONG: { name: '병', element: 'FIRE' },
  JEONG: { name: '정', element: 'FIRE' },
  MU: { name: '무', element: 'EARTH' },
  GI: { name: '기', element: 'EARTH' },
  GYEONG: { name: '경', element: 'METAL' },
  SIN: { name: '신', element: 'METAL' },
  IM: { name: '임', element: 'WATER' },
  GYE: { name: '계', element: 'WATER' },
};

const BRANCHES: Record<PillarResult['branch'], string> = {
  JA: '자',
  CHUK: '축',
  IN: '인',
  MYO: '묘',
  JIN: '진',
  SA: '사',
  O: '오',
  MI: '미',
  SIN: '신',
  YU: '유',
  SUL: '술',
  HAE: '해',
};

/** 신금, 임수처럼 천간을 부를 때 쓰는 오행 이름 */
const STEM_ELEMENT_NAME: Record<Element, string> = {
  WOOD: '목',
  FIRE: '화',
  EARTH: '토',
  METAL: '금',
  WATER: '수',
};

const stemName = (stem: Stem) => `${STEMS[stem].name}${STEM_ELEMENT_NAME[STEMS[stem].element]}`;

/** 서버가 보내지 않은 값은 필드 이름을 그대로 보여준다. */
const line = (value: HighlightedText | undefined | null, fieldName: string): Line =>
  value?.text
    ? { text: value.text, highlight: value.highlight ?? undefined }
    : { text: `${fieldName}.text` };

const fill = <T, R>(
  values: readonly T[] | undefined | null,
  count: number,
  fieldName: string,
  read: (value: T | undefined, fieldName: string) => R,
) =>
  Array.from({ length: values?.length || count }, (_, i) =>
    read(values?.[i], `${fieldName}[${i}]`),
  );

const lines = (
  values: readonly HighlightedText[] | undefined | null,
  count: number,
  fieldName: string,
) => fill(values, count, fieldName, line);

const texts = (values: readonly string[] | undefined | null, fieldName: string) =>
  fill(values, 3, fieldName, (value, name) => value || name);

const elementMeanings = (
  values: readonly ElementMeaning[] | undefined,
  fieldName: string,
  owner: string,
) =>
  fill(values, 1, fieldName, (value, name) => ({
    element: value?.element ? ELEMENT_NAME[value.element] : `${name}.element`,
    owner,
    meaning: value?.meaning || `${name}.meaning`,
  }));

const stone = (value: ResultStone | undefined, fieldName: string): StoneView => ({
  src: value?.imageUrl || null,
  fieldName: `${fieldName}.imageUrl`,
});

const periodsText = (periods: readonly MonthPeriod[]) => periods.map(monthPeriod).join(', ');

export function toResultView(result: SajuAnalysisResult, now?: Date) {
  const { calculation, screens, stones } = result;
  const { pastYear, targetYear, dayMaster } = calculation;
  const past = yearLabel(pastYear.year, now);
  const target = yearLabel(targetYear.year, now);
  const name = result.formOfAddress || 'formOfAddress';
  const concern = result.concernCategory
    ? CONCERN_LABEL[result.concernCategory]
    : 'concernCategory';
  const concernTopic = concern.replace(/운$/, '');
  const ganji = ({ stem, branch }: PillarResult) => `${STEMS[stem].name}${BRANCHES[branch]}년`;

  const pastScore = pastYear.flowScore ?? null;
  const targetScore = targetYear.flowScore ?? null;
  const change = pastScore === null || targetScore === null ? null : targetScore - pastScore;

  const lacking = fill(
    calculation.lackingElements,
    1,
    'calculation.lackingElements',
    (element, fieldName) => (element ? ELEMENT_NAME[element] : fieldName),
  );
  const lackingText = lacking.reduce(
    (text, element) => `${withParticle(text, '과', '와')} ${element}`,
  );

  const targetScoreText =
    targetScore === null ? 'calculation.targetYear.flowScore' : `${targetScore}점`;

  return {
    /** 화면마다 속한 목차 */
    chapters: {
      overview: '한눈에 보기',
      pastMonths: past,
      pastEnergy: past,
      keyword: target,
      targetEnergy: target,
      changes: target,
      topThree: concern,
      fit: concern,
      dayMaster: '나에 대한 해석',
      impression: '나에 대한 해석',
      neededEnergy: '나의 기운',
      remedy: '개운법',
      wish: '소원',
    } satisfies Record<CardKey, string>,
    /** 화면마다 배경에 드는 기운 */
    tones: {
      pastEnergy: STEMS[pastYear.ganji.stem].element,
      dayMaster: STEMS[dayMaster].element,
      neededEnergy: calculation.lackingElements?.[0] ?? calculation.lackingElement,
    } as Partial<Record<CardKey, Element>>,
    stones: {
      mine: stone(stones?.mine, 'stones.mine'),
      pastYear: stone(stones?.pastYear, 'stones.pastYear'),
      targetStem: stone(stones?.targetYear?.[0], 'stones.targetYear[0]'),
      targetBranch: stone(stones?.targetYear?.[1], 'stones.targetYear[1]'),
      needed: stone(stones?.needed?.[0], 'stones.needed[0]'),
      neededNext: stone(stones?.needed?.[1], 'stones.needed[1]'),
    },
    intro: {
      eyebrow: `${name}의 중심 기운은 ${stemName(dayMaster)}`,
      title: screens?.intro?.title || 'screens.intro.title',
      sentence: screens?.intro?.sentence || 'screens.intro.sentence',
    },
    overview: {
      eyebrow: `${target} ${concern} 한눈에 보기`,
      title: `${withParticle(concernTopic, '이', '가')} 고민이시군요.\n전체 흐름부터 볼게요`,
      scores: targetYear.monthlyScores,
      best: targetYear.bestMonths?.length
        ? targetYear.bestMonths.map((month) => ({ month, label: `${month}월` }))
        : [{ month: targetYear.bestMonth, label: 'calculation.targetYear.bestMonths' }],
      rest: targetYear.restPeriod
        ? { period: targetYear.restPeriod, label: monthPeriod(targetYear.restPeriod) }
        : {
            period: { startMonth: targetYear.lowestMonth, endMonth: targetYear.lowestMonth },
            label: 'calculation.targetYear.restPeriod',
          },
      lines: [
        {
          text: `${target} 운세 참고 점수는 ${targetScoreText}이에요.`,
          highlight: targetScoreText,
        },
        {
          text: `부족한 기운은 ${withParticle(lackingText, '이에요', '예요')}.`,
          highlight: lackingText,
        },
      ] satisfies Line[],
    },
    pastMonths: {
      eyebrow: `${past} 월별 운세`,
      title: screens?.pastMonths?.title || 'screens.pastMonths.title',
      lowMonths: pastYear.lowMonths,
      lowMonthsFieldName: 'calculation.pastYear.lowMonths',
      bestPeriod: pastYear.bestPeriod,
      lines: lines(screens?.pastMonths?.sentences, 2, 'screens.pastMonths.sentences'),
    },
    pastEnergy: {
      eyebrow: `${past}의 기운 · ${ganji(pastYear.ganji)}`,
      title: screens?.pastEnergy?.title || 'screens.pastEnergy.title',
      elements: elementMeanings(
        screens?.pastEnergy?.elements,
        'screens.pastEnergy.elements',
        `${name}에게는`,
      ),
      lines: lines(screens?.pastEnergy?.sentences, 2, 'screens.pastEnergy.sentences'),
    },
    keyword: {
      eyebrow: `${target} 운세 키워드`,
      title: screens?.keyword?.title || 'screens.keyword.title',
      from: { label: past, score: pastScore, fieldName: 'calculation.pastYear.flowScore' },
      to: { label: target, score: targetScore, fieldName: 'calculation.targetYear.flowScore' },
      lines: [
        {
          text:
            change === null
              ? `운세 참고 점수는 ${past} ${pastScore === null ? 'calculation.pastYear.flowScore' : `${pastScore}점`}, ${target} ${targetScoreText}이에요.`
              : change === 0
                ? `운세 참고 점수가 ${withParticle(past, '과', '와')} 같아요.`
                : `운세 참고 점수가 ${past}보다 ${Math.abs(change)}점 ${change > 0 ? '올라요' : '내려요'}.`,
        },
        line(screens?.keyword?.sentence, 'screens.keyword.sentence'),
      ] satisfies Line[],
    },
    targetEnergy: {
      eyebrow: `${target}의 기운 · ${ganji(targetYear.ganji)}`,
      title: `${target}엔 어떤 기운이 들어올까요?`,
      elements: elementMeanings(
        screens?.targetEnergy?.elements,
        'screens.targetEnergy.elements',
        `${name}에게는`,
      ),
      lines: lines(screens?.targetEnergy?.sentences, 2, 'screens.targetEnergy.sentences'),
    },
    changes: {
      eyebrow: `${target}, 이렇게 움직여 보세요`,
      title: `${target}엔 무엇이 달라질까요?`,
      items: fill(screens?.changes, 3, 'screens.changes', (value, fieldName) => ({
        label: value?.label || `${fieldName}.label`,
        from: value?.from || `${fieldName}.from`,
        to: value?.to || `${fieldName}.to`,
      })),
      lines: [
        { text: '이 중에 하나만 먼저 해봐도 충분해요.', highlight: '하나만 먼저' },
      ] satisfies Line[],
    },
    topThree: {
      eyebrow: `${target} ${concern} TOP 3`,
      title: `${target} ${concern},\n이 세 가지를 보세요`,
      items: fill(screens?.topThree, 3, 'screens.topThree', (value, fieldName) => ({
        period: value?.periods?.length ? periodsText(value.periods) : `${fieldName}.periods`,
        action: value?.action || `${fieldName}.action`,
      })),
    },
    fit: {
      eyebrow: `${concern} · 나에게 맞는 ${result.concernCategory === 'CAREER' ? '자리' : '방식'}`,
      title: screens?.fit?.title || 'screens.fit.title',
      fits: texts(screens?.fit?.fits, 'screens.fit.fits'),
      cautions: texts(screens?.fit?.cautions, 'screens.fit.cautions'),
    },
    dayMaster: {
      eyebrow: `나를 나타내는 기운, 일간 · ${stemName(dayMaster)}`,
      title: screens?.dayMaster?.title || 'screens.dayMaster.title',
      lines: lines(screens?.dayMaster?.sentences, 3, 'screens.dayMaster.sentences'),
    },
    impression: {
      eyebrow: '주변에 줄 수 있는 인상',
      title: screens?.impression?.title || 'screens.impression.title',
      traits: fill(screens?.impression?.traits, 3, 'screens.impression.traits', (value, name) => ({
        label: value?.label || `${name}.label`,
        visibility: value?.visibility ?? null,
        fieldName: `${name}.visibility`,
      })),
      lines: lines(screens?.impression?.sentences, 2, 'screens.impression.sentences'),
    },
    neededEnergy: {
      eyebrow: '균형을 돕는 기운 · 용신',
      title: screens?.neededEnergy?.title || 'screens.neededEnergy.title',
      lines: lines(screens?.neededEnergy?.sentences, 2, 'screens.neededEnergy.sentences'),
    },
    remedy: {
      eyebrow: '일상에서 해볼 개운법',
      title: '오늘 하나만 해본다면?',
      actions: texts(screens?.remedy?.actions, 'screens.remedy.actions'),
      lines: [line(screens?.remedy?.reason, 'screens.remedy.reason')],
    },
    wish: {
      title: '돌을 하나씩 쌓아 소원을 이뤄요',
      lines: [
        {
          text: `개운법을 하나 할 때마다\n${name}의 돌탑에 돌이 하나 올라가요.`,
          highlight: '돌이 하나 올라가요',
        },
      ] satisfies Line[],
    },
  };
}
