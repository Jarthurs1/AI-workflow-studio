export type AuthRole = 'user' | 'admin';

export interface AuthUser {
  username: string;
  email: string;
  role: AuthRole;
}

export interface AuthSession {
  user: AuthUser;
  loggedInAt: string;
}

export interface UserAccount extends AuthUser {
  id: string;
  password: string;
}

export interface UserAccountInput {
  username: string;
  email: string;
  password: string;
  role: AuthRole;
}

export interface UserAccountUpdateInput {
  username: string;
  email: string;
  password?: string;
  role: AuthRole;
}
