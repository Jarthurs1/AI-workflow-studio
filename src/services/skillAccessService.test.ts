import { describe, expect, it } from 'vitest';
import { workflowData } from '../data/mockData';
import { canAccessSkill, getAccessibleSkills } from './skillAccessService';

describe('skillAccessService', () => {
  it('returns only published skills for users', () => {
    const accessible = getAccessibleSkills(workflowData.skills, 'user');
    expect(accessible.length).toBe(7);
    expect(accessible.every((skill) => skill.status === 'published')).toBe(true);
    expect(accessible.map((skill) => skill.name)).toEqual([
      'Business Case Generator',
      'Roadmap Builder',
      'Quarterly Planning Assistant',
      'Sprint Planning Assistant',
      'User Story Generator',
      'Acceptance Criteria Generator',
      'Go-To-Market Checklist',
    ]);
  });

  it('returns all skills for admins', () => {
    expect(getAccessibleSkills(workflowData.skills, 'admin').length).toBe(workflowData.skills.length);
  });

  it('blocks review skills for users', () => {
    const reviewSkill = workflowData.skills.find((skill) => skill.status === 'review');
    expect(reviewSkill).toBeDefined();
    expect(canAccessSkill(reviewSkill, 'user')).toBe(false);
    expect(canAccessSkill(reviewSkill, 'admin')).toBe(true);
  });
});
