import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createUserAccount,
  deleteUserAccount,
  findUserAccountByEmail,
  listUserAccounts,
  resetUserAccountsForTests,
  updateUserAccount,
} from './userManagementService';

describe('userManagementService', () => {
  const storage = new Map<string, string>();

  beforeEach(() => {
    storage.clear();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    });
  });

  afterEach(() => {
    resetUserAccountsForTests();
    vi.unstubAllGlobals();
  });

  it('seeds default demo users', () => {
    expect(listUserAccounts()).toHaveLength(2);
    expect(findUserAccountByEmail('john@test.com')?.username).toBe('John');
  });

  it('creates a new user account', () => {
    const created = createUserAccount({
      username: 'Taylor',
      email: 'taylor@test.com',
      password: 'Password123',
      role: 'user',
    });

    expect('error' in created).toBe(false);
    expect(listUserAccounts()).toHaveLength(3);
    expect(findUserAccountByEmail('taylor@test.com')?.username).toBe('Taylor');
  });

  it('updates an existing user account', () => {
    const john = findUserAccountByEmail('john@test.com');
    expect(john).toBeDefined();

    const updated = updateUserAccount(john!.id, {
      username: 'Johnny',
      email: 'johnny@test.com',
      role: 'user',
    });

    expect('error' in updated).toBe(false);
    expect(findUserAccountByEmail('johnny@test.com')?.username).toBe('Johnny');
  });

  it('prevents deleting the only admin account', () => {
    const admin = findUserAccountByEmail('admin@test.com');
    expect(admin).toBeDefined();

    const result = deleteUserAccount(admin!.id, 'john@test.com');
    expect(result.error).toMatch(/administrator/i);
  });
});
