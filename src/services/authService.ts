import type { AuthSession, AuthUser } from '../types/auth';
import { findUserAccountByEmail } from './userManagementService';

const SESSION_STORAGE_KEY = 'epos-auth-session';

function getSessionStorage(): Storage | null {
  if (typeof globalThis.sessionStorage === 'undefined') {
    return null;
  }

  return globalThis.sessionStorage;
}

export function authenticate(email: string, password: string): AuthSession | null {
  const account = findUserAccountByEmail(email);
  if (!account || account.password !== password) {
    return null;
  }

  return {
    user: {
      username: account.username,
      email: account.email,
      role: account.role,
    },
    loggedInAt: new Date().toISOString(),
  };
}

export function loadStoredSession(): AuthSession | null {
  const raw = getSessionStorage()?.getItem(SESSION_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.user?.email || !parsed.user.role || !parsed.user.username) {
      return null;
    }

    const account = findUserAccountByEmail(parsed.user.email);
    if (!account) {
      return null;
    }

    return {
      user: toAuthUser(account),
      loggedInAt: parsed.loggedInAt,
    };
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession): void {
  getSessionStorage()?.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  getSessionStorage()?.removeItem(SESSION_STORAGE_KEY);
}

function toAuthUser(account: { username: string; email: string; role: AuthUser['role'] }): AuthUser {
  return {
    username: account.username,
    email: account.email,
    role: account.role,
  };
}
