'use client';

import {
  getGetNotificationSettingsQueryKey,
  useGetNotificationSettingsSuspense,
  useUpdateNotificationSettings,
} from '@moun/api';
import { useQueryClient } from '@tanstack/react-query';

import { errorMessage } from '@/shared/components/client-boundary';

import { MenuGroup, SwitchRow } from '../components/menu-list';

const ROWS = [
  { key: 'morningFortune', label: '아침 운세', description: '매일 오전 9:00' },
  {
    key: 'eveningRecord',
    label: '밤 기록 알림',
    description: '매일 오후 9:00 · 오늘 돌을 못 쌓았을 때만',
  },
] as const;

export function NotificationSettingsContainer() {
  const queryClient = useQueryClient();
  const queryKey = getGetNotificationSettingsQueryKey();
  const { data: settings } = useGetNotificationSettingsSuspense();

  const { mutate, isPending, variables, error } = useUpdateNotificationSettings({
    mutation: {
      onSuccess: async (saved) => {
        await queryClient.cancelQueries({ queryKey, exact: true });
        queryClient.setQueryData(queryKey, saved);
      },
    },
  });
  const visibleSettings = isPending ? { ...settings, ...variables?.data } : settings;

  return (
    <MenuGroup title="알림">
      {ROWS.map(({ key: field, label, description }) => (
        <SwitchRow
          key={field}
          label={label}
          description={description}
          checked={visibleSettings[field]}
          disabled={isPending}
          onCheckedChange={(checked) => mutate({ data: { [field]: checked } })}
        />
      ))}
      {error && (
        <li role="alert" className="text-caption text-status-negative">
          알림 설정을 바꾸지 못했어요. {errorMessage(error)}
        </li>
      )}
    </MenuGroup>
  );
}
