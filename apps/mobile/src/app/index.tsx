import { useLocalSearchParams } from 'expo-router';

import { HomeScreen } from '@/domains/home/components/home-screen';

export default function Index() {
  // 딥링크: mobile:///?path=/home
  const { path } = useLocalSearchParams<{ path?: string }>();
  return <HomeScreen path={path} />;
}
