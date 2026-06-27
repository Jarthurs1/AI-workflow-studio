import { describe, expect, it } from 'vitest';
import { getDefaultRouteForRole, getNavItemsForRole } from './navigation';

describe('navigation', () => {
  it('shows only skill pages for users', () => {
    const labels = getNavItemsForRole('user').map((item) => item.label);
    expect(labels).toEqual(['Skill Library', 'Skill Runner']);
  });

  it('shows all pages for admins', () => {
    const labels = getNavItemsForRole('admin').map((item) => item.label);
    expect(labels).toEqual([
      'Dashboard',
      'Ontology Builder',
      'Skill Library',
      'Skill Runner',
      'Run History',
      'User Management',
    ]);
  });

  it('routes users to the skill library by default', () => {
    expect(getDefaultRouteForRole('user')).toBe('/skills');
    expect(getDefaultRouteForRole('admin')).toBe('/');
  });
});
