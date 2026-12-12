import { TIME_SEGMENTS } from '@/features/fortune/constants';
import { clamp } from '@/features/fortune/utils/clamp';

const MINUTES_PER_DAY = 24 * 60;

/** 0시 기준 분(0~1439)이 속한 시간대 구간의 index */
export function getSegmentIndex(minutes: number): number {
  const index = TIME_SEGMENTS.findIndex(({ start, end }) => minutes >= start && minutes < end);
  return index === -1 ? TIME_SEGMENTS.length - 1 : index;
}

/**
 * 시각을 그래프 가로축 비율(0~1)로 바꾼다.
 * 구간마다 길이(시간)가 달라도 라벨은 같은 간격으로 놓이므로, 각 구간을 같은 폭으로 보고 그 안에서 시간 비율만큼 옮긴다.
 */
export function getTimeRatio(minutes: number): number {
  const clamped = clamp(minutes, 0, MINUTES_PER_DAY - 1);
  const index = getSegmentIndex(clamped);
  const segment = TIME_SEGMENTS[index];
  if (!segment) return 0;
  return (index + (clamped - segment.start) / (segment.end - segment.start)) / TIME_SEGMENTS.length;
}

/** 구간 index 의 가운데 지점(라벨 위치)을 가로축 비율(0~1)로 */
export function getSegmentCenterRatio(index: number): number {
  return (index + 0.5) / TIME_SEGMENTS.length;
}
