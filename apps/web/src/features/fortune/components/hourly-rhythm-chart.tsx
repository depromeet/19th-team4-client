'use client';

import { useId } from 'react';

import { useNowMinutes } from '@/features/fortune/hooks/use-now-minutes';
import type { HourlyRhythm } from '@/features/fortune/types';
import { clamp } from '@/features/fortune/utils/clamp';
import { createMonotoneCurve } from '@/features/fortune/utils/monotone-curve';

/**
 * Figma `Chart/Rhythm`(1172:45435) 기준 좌표. 폭 354 에 하루 24시간을 그리고, 화면이 넓으면 가로로만 늘린다.
 * 6시간 구간마다 라벨 하나를 두고, 지금이 속한 구간을 칠한다.
 */
const WIDTH = 354;
const HEIGHT = 230;
/** 점수 100 / 0 일 때 곡선 높이 */
const Y_TOP = 29;
const Y_BOTTOM = 160;
const BASELINE = 196;
const ZONES = [
  { label: '12시', labelX: 8 },
  { label: '6시', labelX: 94.5 },
  { label: '12시', labelX: 183 },
  { label: '6시', labelX: 271.5 },
];

const toX = (minutes: number) => (minutes / 1440) * WIDTH;
const toY = (score: number) => Y_BOTTOM - (clamp(score, 0, 100) / 100) * (Y_BOTTOM - Y_TOP);
const percent = (x: number) => `${(x / WIDTH) * 100}%`;

type HourlyRhythmChartProps = {
  rhythm: HourlyRhythm;
};

export function HourlyRhythmChart({ rhythm }: HourlyRhythmChartProps) {
  const areaGradientId = useId();
  const nowMinutes = useNowMinutes();

  // 점수는 2시간 구간의 가운데(1, 3, …, 23시)에 두고, 양 끝 바깥(-1시, 25시)에 처음과 마지막 점수를 한 번 더 둔다
  const scores = rhythm.map(({ score }) => score);
  const points = [scores[0], ...scores, scores.at(-1)].map((score = 0, i) => ({
    x: toX(i * 120 - 60),
    y: toY(score),
  }));
  const { path, getY } = createMonotoneCurve(points);

  const now =
    nowMinutes === null
      ? null
      : {
          x: toX(nowMinutes),
          y: getY(toX(nowMinutes)),
          zone: Math.floor(nowMinutes / 360),
          score: scores[Math.floor(nowMinutes / 120)],
        };

  return (
    <div
      role="img"
      aria-label={now ? `시간대별 운세 그래프, 지금 ${now.score}점` : '시간대별 운세 그래프'}
      className="relative mt-2.5 shrink-0"
      style={{ height: HEIGHT }}
    >
      {/* 구간 배경, 격자, 곡선은 양 끝을 흐리게 한다 (Figma edge fade 14%) */}
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-0 size-full overflow-visible mask-[linear-gradient(90deg,transparent,black_14%,black_86%,transparent)]"
      >
        <defs>
          {/* 면은 곡선 최고점에서 14% 로 시작해 바닥선에서 사라진다 */}
          <linearGradient
            id={areaGradientId}
            x1="0"
            y1={Math.min(...points.map(({ y }) => y))}
            x2="0"
            y2={BASELINE}
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--color-accent-normal)" stopOpacity="0.14" />
            <stop offset="1" stopColor="var(--color-accent-normal)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* 지금 구간 띠: accent/subtle 에 레이어 0.6 (Figma `1172:45435`) */}
        {now && (
          <rect
            x={(now.zone * WIDTH) / 4}
            y="16"
            width={WIDTH / 4}
            height="180"
            className="fill-accent-subtle"
            opacity="0.6"
          />
        )}
        {[76, 136].map((y) => (
          <rect
            key={y}
            y={y}
            width={WIDTH}
            height="1"
            className="fill-background-card"
            opacity="0.5"
          />
        ))}
        <rect y={BASELINE} width={WIDTH} height="1" className="fill-line-normal" />
        <path
          d={`${path} L ${toX(1500)} ${BASELINE} L ${toX(-60)} ${BASELINE} Z`}
          fill={`url(#${areaGradientId})`}
        />
        <path
          d={path}
          fill="none"
          stroke="var(--color-accent-normal)"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <svg aria-hidden className="absolute inset-0 size-full overflow-visible text-[11px]">
        {ZONES.map(({ label, labelX }, zone) => (
          <text
            key={labelX}
            x={percent(labelX)}
            y="206"
            dominantBaseline="hanging"
            className={
              zone === now?.zone
                ? 'fill-accent-strong font-semibold'
                : 'fill-label-assistive font-medium'
            }
          >
            {label}
          </text>
        ))}
        {now && (
          <g className="fill-accent-normal">
            <rect
              x={percent(now.x)}
              y={now.y}
              width="1"
              height={BASELINE - now.y}
              transform="translate(-0.5)"
              opacity="0.35"
            />
            <circle cx={percent(now.x)} cy={now.y} r="16" opacity="0.2" />
            <circle
              cx={percent(now.x)}
              cy={now.y}
              r="6"
              className="stroke-background-raised"
              strokeWidth="2"
            />
          </g>
        )}
      </svg>

      {/* 지금 점수 칩. 꼬리 끝이 halo 위에 닿는다 */}
      {now && (
        <div
          aria-hidden
          className="absolute flex -translate-x-1/2 -translate-y-full flex-col items-center"
          style={{ left: percent(now.x), top: now.y - 16 }}
        >
          <span className="rounded-lg bg-background-tooltip px-[9px] py-[5px] text-[13px] leading-[1.23] font-semibold tracking-[-0.02em] whitespace-nowrap text-label-inverse">
            {now.score}점
          </span>
          <svg width="10" height="5" className="fill-background-tooltip">
            <path d="M0 0h10L5 5z" />
          </svg>
        </div>
      )}
    </div>
  );
}
