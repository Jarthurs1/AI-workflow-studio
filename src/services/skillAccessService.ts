import type { AuthRole } from '../types/auth';
import type { Skill } from '../types';

export function getAccessibleSkills(skills: Skill[], role: AuthRole): Skill[] {
  if (role === 'admin') {
    return skills;
  }

  return skills.filter((skill) => skill.status === 'published');
}

export function canAccessSkill(skill: Skill | undefined, role: AuthRole): boolean {
  if (!skill) {
    return false;
  }

  if (role === 'admin') {
    return true;
  }

  return skill.status === 'published';
}
