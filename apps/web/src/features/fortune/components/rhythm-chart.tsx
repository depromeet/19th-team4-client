'use client';

import { useId } from 'react';

import { TIME_SEGMENTS } from '@/features/fortune/constants';
import { useNowMinutes } from '@/features/fortune/hooks/use-now-minutes';
import { createMonotoneCurve, type Point } from '@/features/fortune/utils/monotone-curve';
import {
  getSegmentCenterRatio,
  getSegmentIndex,
  getTimeRatio,
} from '@/features/fortune/utils/time-segment';
import { cn } from '@/shared/utils/cn';

/**
 * Figma `Rhythm line chart` 기준 좌표 (402×230, 화면 양 끝까지 채움).
 * 가로는 화면 폭에 맞춰 늘어나고 세로는 고정이라, HTML 요소의 가로 위치는 % 로 둔다.
 */
const WIDTH = 402;
const HEIGHT = 230;
const INSET_X = 24;
const CONTENT_WIDTH = WIDTH - INSET_X * 2;
/** 점수 100 / 0 일 때 곡선 높이 */
const Y_TOP = 54;
const Y_BOTTOM = 166;
const BASELINE = 202;
const GRID_YS = [82, 142, BASELINE];
const LABEL_TOP = 212;
/** '지금' 라벨은 점 중심보다 39px 위 */
const NOW_LABEL_OFFSET = 39;

const toX = (ratio: number) => INSET_X + ratio * CONTENT_WIDTH;
const toY = (score: number) =>
  Y_BOTTOM - (Math.min(Math.max(score, 0), 100) / 100) * (Y_BOTTOM - Y_TOP);
const toPercent = (x: number) => `${(x / WIDTH) * 100}%`;

/** 구간 가운데마다 점을 두고, 화면 양 끝은 첫·마지막 기울기를 이어 자연스럽게 흘러나가게 한다 */
function getCurvePoints(rhythm: number[]): Point[] {
  const centers = rhythm.map((score, i) => ({ x: toX(getSegmentCenterRatio(i)), y: toY(score) }));
  const extend = (from: Point, toward: Point, x: number): Point => {
    const slope = (from.y - toward.y) / (from.x - toward.x);
    const y = Math.min(Math.max(from.y + slope * (x - from.x), Y_TOP), Y_BOTTOM);
    return { x, y };
  };
  const [first, second] = centers;
  const [beforeLast, last] = centers.slice(-2);
  if (!first || !second || !beforeLast || !last) {
    throw new Error('시간대별 점수는 2개 이상이어야 합니다.');
  }
  return [extend(first, second, 0), ...centers, extend(last, beforeLast, WIDTH)];
}

type RhythmChartProps = {
  /** 시간대별 점수 (0~100). TIME_SEGMENTS 와 같은 순서 */
  rhythm: number[];
};

export function RhythmChart({ rhythm }: RhythmChartProps) {
  const id = useId();
  const nowMinutes = useNowMinutes();

  const points = getCurvePoints(rhythm);
  const { path, getY } = createMonotoneCurve(points);
  const areaPath = `${path} L ${WIDTH} ${BASELINE} L 0 ${BASELINE} Z`;
  const peak = points.reduce((highest, point) => (point.y < highest.y ? point : highest));

  // 선 색: 오르는 구간은 하늘색, 꼭대기를 지나 내려가며 피치색으로 (Figma: 꼭대기 50% · 피치 72%)
  const peakRatio = peak.x / WIDTH;
  const lineStops = [
    { offset: peakRatio * 0.6, color: '#AEE9FE' },
    { offset: peakRatio, color: '#5CD7FF' },
    { offset: peakRatio + (1 - peakRatio) * 0.44, color: '#FFA89F' },
  ];

  const now =
    nowMinutes === null
      ? null
      : (() => {
          const x = toX(getTimeRatio(nowMinutes));
          return { x, y: getY(x), segmentIndex: getSegmentIndex(nowMinutes) };
        })();

  const lineGradientId = `${id}-line`;
  const glowGradientId = `${id}-glow`;
  const areaGradientId = `${id}-area`;
  const glowFilterId = `${id}-glow-blur`;
  const lineFilterId = `${id}-line-shadow`;

  return (
    <div
      role="img"
      aria-label="시간대별 운세 그래프"
      className="relative -mx-6 shrink-0"
      style={{ height: HEIGHT }}
    >
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 size-full overflow-visible"
      >
        <defs>
          <linearGradient
            id={areaGradientId}
            x1="0"
            y1={peak.y}
            x2="0"
            y2={BASELINE}
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#5CD7FF" stopOpacity="0.35" />
            <stop offset="0.45" stopColor="#5CD7FF" stopOpacity="0.12" />
            <stop offset="1" stopColor="#BFCCFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id={glowGradientId}
            x1="0"
            y1="0"
            x2={WIDTH}
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#5CD7FF" stopOpacity="0.35" />
            {lineStops.map(({ offset, color }) => (
              <stop key={offset} offset={offset} stopColor={color} />
            ))}
            <stop offset="1" stopColor="#FFA89F" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient
            id={lineGradientId}
            x1="0"
            y1="0"
            x2={WIDTH}
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#BFCCFF" stopOpacity="0" />
            {lineStops.map(({ offset, color }) => (
              <stop key={offset} offset={offset} stopColor={color} />
            ))}
            <stop offset="1" stopColor="#FFA89F" stopOpacity="0" />
          </linearGradient>
          <filter id={glowFilterId} x="-10%" y="-50%" width="120%" height="200%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter id={lineFilterId} x="-10%" y="-50%" width="120%" height="200%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="16"
              floodColor="#5CD7FF"
              floodOpacity="0.12"
            />
          </filter>
        </defs>

        {GRID_YS.map((y) => (
          <rect
            key={y}
            x={INSET_X}
            y={y}
            width={CONTENT_WIDTH}
            height="1"
            fill="rgb(255 255 255 / 0.06)"
          />
        ))}
        <path d={areaPath} fill={`url(#${areaGradientId})`} />
        <path
          d={path}
          fill="none"
          stroke={`url(#${glowGradientId})`}
          strokeWidth="10"
          opacity="0.5"
          filter={`url(#${glowFilterId})`}
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={path}
          fill="none"
          stroke={`url(#${lineGradientId})`}
          strokeWidth="1"
          filter={`url(#${lineFilterId})`}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {now && (
        <div aria-hidden className="absolute inset-0">
          <div
            className="absolute w-[1.5px] -translate-x-1/2 bg-linear-to-b from-[#5cd7ff] to-[rgb(127_212_240/0)]"
            style={{ left: toPercent(now.x), top: now.y, height: BASELINE - now.y }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG */}
          <img
            src="/images/fortune/now-halo.svg"
            alt=""
            width={56}
            height={56}
            className="absolute size-14 -translate-1/2"
            style={{ left: toPercent(now.x), top: now.y }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG */}
          <img
            src="/images/fortune/now-ring.svg"
            alt=""
            width={20}
            height={20}
            className="absolute size-5 -translate-1/2"
            style={{ left: toPercent(now.x), top: now.y }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- 정적 SVG */}
          <img
            src="/images/fortune/now-dot.svg"
            alt=""
            width={26}
            height={26}
            className="absolute size-6.5 -translate-1/2"
            style={{ left: toPercent(now.x), top: now.y }}
          />
          <p
            className="absolute -translate-x-1/2 text-caption whitespace-nowrap text-label-alternative"
            style={{ left: toPercent(now.x), top: now.y - NOW_LABEL_OFFSET }}
          >
            지금
          </p>
        </div>
      )}

      <ol className="absolute inset-x-0" style={{ top: LABEL_TOP }}>
        {TIME_SEGMENTS.map(({ label }, i) => (
          <li
            key={label}
            aria-current={now?.segmentIndex === i ? 'time' : undefined}
            className={cn(
              'absolute w-[54px] -translate-x-1/2 text-center text-caption',
              now?.segmentIndex === i ? 'text-label-strong' : 'text-label-alternative',
            )}
            style={{ left: toPercent(toX(getSegmentCenterRatio(i))) }}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}
