'use client';

import { useGetStone } from '@moun/api/server';

import { StoneRecord } from '@/features/stone/components/stone-record';

export function StoneRecordContainer({ id }: { id: number }) {
  const query = useGetStone(id, { query: { retry: false } });
  const data = query.data?.data;
  const detail = data && 'name' in data ? data : undefined;

  return (
    <StoneRecord detail={detail} pending={query.isPending} onRetry={() => void query.refetch()} />
  );
}
