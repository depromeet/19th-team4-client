import { type AuthTokens, isAuthTokens } from '@moun/shared/bridge';
import * as SecureStore from 'expo-secure-store';

const KEY = 'auth-tokens';

// 로그아웃 직후의 조회가 삭제를 앞지르지 않도록 순서대로 실행한다.
let queue: Promise<unknown> = Promise.resolve();

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task, task);
  queue = result;
  return result;
}

/** 로그인 토큰을 기기의 보안 저장소(Keychain / Keystore)에 보관한다. */
export const tokenStorage = {
  get: (): Promise<AuthTokens | null> =>
    enqueue(async () => {
      try {
        const tokens: unknown = JSON.parse((await SecureStore.getItemAsync(KEY)) ?? 'null');
        return isAuthTokens(tokens) ? tokens : null;
      } catch {
        return null;
      }
    }),
  set: (tokens: AuthTokens) => enqueue(() => SecureStore.setItemAsync(KEY, JSON.stringify(tokens))),
  clear: () => enqueue(() => SecureStore.deleteItemAsync(KEY)),
};
