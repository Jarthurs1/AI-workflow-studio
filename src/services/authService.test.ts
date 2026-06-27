import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetUserAccountsForTests } from './userManagementService';
import { authenticate, clearSession, loadStoredSession, saveSession } from './authService';

describe('authService', () => {
  const sessionStorage = new Map<string, string>();
  const localStorage = new Map<string, string>();

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => sessionStorage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        sessionStorage.set(key, value);
      },
      removeItem: (key: string) => {
        sessionStorage.delete(key);
      },
    });
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => localStorage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        localStorage.set(key, value);
      },
      removeItem: (key: string) => {
        localStorage.delete(key);
      },
    });
  });

  afterEach(() => {
    clearSession();
    resetUserAccountsForTests();
    vi.unstubAllGlobals();
  });

  it('authenticates the demo user account', () => {
    const session = authenticate('john@test.com', 'Password');
    expect(session?.user).toEqual({
      username: 'John',
      email: 'john@test.com',
      role: 'user',
    });
  });

  it('authenticates the demo admin account', () => {
    const session = authenticate('admin@test.com', 'Password');
    expect(session?.user.role).toBe('admin');
    expect(session?.user.username).toBe('Admin');
  });

  it('rejects invalid credentials', () => {
    expect(authenticate('john@test.com', 'wrong-password')).toBeNull();
    expect(authenticate('missing@test.com', 'Password')).toBeNull();
  });

  it('persists and restores sessions', () => {
    const session = authenticate('john@test.com', 'Password');
    expect(session).not.toBeNull();
    saveSession(session!);
    expect(loadStoredSession()?.user.email).toBe('john@test.com');
  });
});
