'use client';

import { useGetStone } from '@moun/api/server';
import { m, useIsPresent, useReducedMotion } from 'motion/react';

import { StoneRecord } from '@/features/stone/components/stone-record';
import { stoneRecordMotion } from '@/features/stone/utils/stone-record-motion';

const AnimatedStoneRecord = m.create(StoneRecord);

type StoneRecordContainerProps = {
  stoneId: number;
  recordId: string;
};

export function StoneRecordContainer({ stoneId, recordId }: StoneRecordContainerProps) {
  const present = useIsPresent();
  const reducedMotion = useReducedMotion();
  const query = useGetStone(stoneId, { query: { retry: false, enabled: present } });
  const data = query.data?.data;
  const detail = data && 'name' in data ? data : undefined;

  return (
    <AnimatedStoneRecord
      {...(reducedMotion ? {} : stoneRecordMotion)}
      id={recordId}
      detail={detail}
      pending={query.isPending}
      inert={!present}
      onRetry={() => void query.refetch()}
    />
  );
}
