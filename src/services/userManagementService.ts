import type { AuthRole, UserAccount, UserAccountInput, UserAccountUpdateInput } from '../types/auth';

const USERS_STORAGE_KEY = 'epos-user-accounts';

const SEED_USERS: UserAccount[] = [
  {
    id: 'user-john',
    username: 'John',
    email: 'john@test.com',
    password: 'Password',
    role: 'user',
  },
  {
    id: 'user-admin',
    username: 'Admin',
    email: 'admin@test.com',
    password: 'Password',
    role: 'admin',
  },
];

function getLocalStorage(): Storage | null {
  if (typeof globalThis.localStorage === 'undefined') {
    return null;
  }

  return globalThis.localStorage;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function cloneUsers(users: UserAccount[]): UserAccount[] {
  return users.map((user) => ({ ...user }));
}

export function loadUserAccounts(): UserAccount[] {
  const raw = getLocalStorage()?.getItem(USERS_STORAGE_KEY);
  if (!raw) {
    return cloneUsers(SEED_USERS);
  }

  try {
    const parsed = JSON.parse(raw) as UserAccount[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return cloneUsers(SEED_USERS);
    }

    return parsed
      .filter(
        (user) =>
          user &&
          typeof user.id === 'string' &&
          typeof user.username === 'string' &&
          typeof user.email === 'string' &&
          typeof user.password === 'string' &&
          (user.role === 'user' || user.role === 'admin'),
      )
      .map((user) => ({
        id: user.id,
        username: user.username.trim(),
        email: normalizeEmail(user.email),
        password: user.password,
        role: user.role,
      }));
  } catch {
    return cloneUsers(SEED_USERS);
  }
}

export function saveUserAccounts(users: UserAccount[]): void {
  getLocalStorage()?.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function listUserAccounts(): UserAccount[] {
  return loadUserAccounts().sort((left, right) => left.username.localeCompare(right.username));
}

export function findUserAccountByEmail(email: string): UserAccount | undefined {
  const normalizedEmail = normalizeEmail(email);
  return loadUserAccounts().find((user) => user.email === normalizedEmail);
}

export function createUserAccount(input: UserAccountInput): UserAccount | { error: string } {
  const username = input.username.trim();
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (!username) {
    return { error: 'Username is required.' };
  }

  if (!isValidEmail(email)) {
    return { error: 'Enter a valid email address.' };
  }

  if (!password.trim()) {
    return { error: 'Password is required.' };
  }

  const users = loadUserAccounts();
  if (users.some((user) => user.email === email)) {
    return { error: 'A user with this email already exists.' };
  }

  const nextUser: UserAccount = {
    id: `user-${crypto.randomUUID?.() ?? Date.now().toString()}`,
    username,
    email,
    password,
    role: input.role,
  };

  saveUserAccounts([...users, nextUser]);
  return nextUser;
}

export function updateUserAccount(
  userId: string,
  input: UserAccountUpdateInput,
): UserAccount | { error: string } {
  const username = input.username.trim();
  const email = normalizeEmail(input.email);
  const users = loadUserAccounts();
  const index = users.findIndex((user) => user.id === userId);

  if (index === -1) {
    return { error: 'User not found.' };
  }

  if (!username) {
    return { error: 'Username is required.' };
  }

  if (!isValidEmail(email)) {
    return { error: 'Enter a valid email address.' };
  }

  if (users.some((user) => user.id !== userId && user.email === email)) {
    return { error: 'A user with this email already exists.' };
  }

  const current = users[index];
  const nextRole = input.role;
  const adminCount = users.filter((user) => user.role === 'admin').length;

  if (current.role === 'admin' && nextRole === 'user' && adminCount <= 1) {
    return { error: 'At least one administrator account is required.' };
  }

  const password = input.password?.trim() ? input.password : current.password;
  if (!password) {
    return { error: 'Password is required.' };
  }

  const updated: UserAccount = {
    ...current,
    username,
    email,
    password,
    role: nextRole,
  };

  users[index] = updated;
  saveUserAccounts(users);
  return updated;
}

export function deleteUserAccount(userId: string, currentUserEmail: string): { error?: string } {
  const users = loadUserAccounts();
  const target = users.find((user) => user.id === userId);

  if (!target) {
    return { error: 'User not found.' };
  }

  if (target.email === normalizeEmail(currentUserEmail)) {
    return { error: 'You cannot delete the account you are currently signed in with.' };
  }

  const adminCount = users.filter((user) => user.role === 'admin').length;
  if (target.role === 'admin' && adminCount <= 1) {
    return { error: 'At least one administrator account is required.' };
  }

  saveUserAccounts(users.filter((user) => user.id !== userId));
  return {};
}

export function resetUserAccountsForTests(): void {
  getLocalStorage()?.removeItem(USERS_STORAGE_KEY);
}

export function toPublicUser(user: UserAccount): Omit<UserAccount, 'password'> {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

export function formatRoleLabel(role: AuthRole): string {
  return role === 'admin' ? 'Administrator' : 'User';
}
