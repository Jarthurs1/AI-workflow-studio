export const PUBLISHED_SKILL_NAMES = [
  'Business Case Generator',
  'Roadmap Builder',
  'Quarterly Planning Assistant',
  'Sprint Planning Assistant',
  'User Story Generator',
  'Acceptance Criteria Generator',
  'Go-To-Market Checklist',
];

export function applyPublishedSkillStatuses(skills) {
  const publishedNames = new Set(PUBLISHED_SKILL_NAMES);

  for (const skill of skills) {
    skill.status = publishedNames.has(skill.name) ? 'published' : 'review';
  }

  return skills;
}
