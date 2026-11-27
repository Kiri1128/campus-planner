import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, signIn as apiSignIn } from '../api/auth';
import { clearLocalUserData } from '../storage/asyncStorage';
import type { LoginInput, User } from '../api/types';
import { readToken, removeToken, saveToken } from './authStorage';
import { restoreSession, Session } from './restoreSession';

export interface AuthContextValue {
  user: User | null;
  /** Токен хранится в памяти приложения (и в SecureStore), но не в параметрах маршрутов и не в логах. */
  accessToken: string | null;
  /** true, пока идёт восстановление сессии при запуске. */
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (credentials: LoginInput) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Восстановление сессии при запуске: токен из SecureStore → /auth/me.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const restored = await restoreSession({ readToken, getCurrentUser, removeToken });
      if (cancelled) return;
      setSession(restored);
      setIsLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (credentials: LoginInput) => {
    // при ошибке бросает ApiError, его покажет экран входа
    const { accessToken, user } = await apiSignIn(credentials);

    try {
      await saveToken(accessToken);
    } catch {
      // Сессия на этот запуск всё равно работает, просто после перезапуска придётся войти снова.
      console.warn('Не удалось сохранить токен в защищённом хранилище.');
    }

    setSession({ user, accessToken });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await removeToken(); // 1. удаляем токен из SecureStore
    } catch {
      console.warn('Не удалось удалить токен из защищённого хранилища.');
    }
    await clearLocalUserData(); // личные данные на устройстве (черновик) не должны достаться следующему пользователю
    setSession(null); // 2. очищаем user и accessToken (3. экран входа откроет защита маршрутов)
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      accessToken: session?.accessToken ?? null,
      isLoading,
      isAuthenticated: session !== null,
      signIn,
      signOut,
    }),
    [session, isLoading, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
