import type { AuthRole } from '../types/auth';

export interface NavItem {
  to: string;
  label: string;
  icon: string;
  roles: AuthRole[];
}

export const navItems: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: '◫', roles: ['admin'] },
  { to: '/ontology', label: 'Ontology Builder', icon: '⬡', roles: ['admin'] },
  { to: '/skills', label: 'Skill Library', icon: '▣', roles: ['user', 'admin'] },
  { to: '/runner', label: 'Skill Runner', icon: '▶', roles: ['user', 'admin'] },
  { to: '/history', label: 'Run History', icon: '◷', roles: ['admin'] },
  { to: '/users', label: 'User Management', icon: '◎', roles: ['admin'] },
];

export function getNavItemsForRole(role: AuthRole): NavItem[] {
  return navItems.filter((item) => item.roles.includes(role));
}

export function getDefaultRouteForRole(role: AuthRole): string {
  return role === 'admin' ? '/' : '/skills';
}
