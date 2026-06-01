import { useCallback } from 'react';
import type { Session } from '../types';

const STORAGE_KEY = 'chat_session';

export function useSession() {
  const getSession = useCallback((): Session | null => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const session: Session = JSON.parse(raw);

      /* Check expiry */
      if (new Date(session.expiresAt) <= new Date()) {
        sessionStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }, []);

  const saveSession = useCallback((session: Session) => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }, []);

  const clearSession = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  const isExpired = useCallback((session: Session): boolean => {
    return new Date(session.expiresAt) <= new Date();
  }, []);

  return { getSession, saveSession, clearSession, isExpired };
}
