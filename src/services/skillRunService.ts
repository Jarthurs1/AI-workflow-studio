import type { Skill, SkillRun } from '../types';

const STORAGE_KEY = 'eaws-skill-runs';

export function loadSkillRuns(seedRuns: SkillRun[]): SkillRun[] {
  if (typeof window === 'undefined') {
    return seedRuns;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return seedRuns;
  }

  try {
    const parsed = JSON.parse(stored) as SkillRun[];
    if (!Array.isArray(parsed)) {
      return seedRuns;
    }

    const seedIds = new Set(seedRuns.map((run) => run.id));
    const customRuns = parsed.filter((run) => !seedIds.has(run.id));
    return [...seedRuns, ...customRuns];
  } catch {
    return seedRuns;
  }
}

export function saveSkillRuns(runs: SkillRun[]): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
}

export function createSkillRun(
  skill: Skill,
  inputs: Record<string, string>,
  output: Record<string, string>,
  user = 'You',
): SkillRun {
  const outputSummary = output.summary ?? `Completed ${skill.name} with structured output.`;

  return {
    id: `run-${crypto.randomUUID()}`,
    skillId: skill.id,
    skillName: skill.name,
    department: skill.department,
    user,
    ranAt: new Date().toISOString(),
    outputSummary,
    estimatedTimeSavedMinutes: skill.estimatedTimeSavedMinutes,
    inputs,
    output,
  };
}

export function appendSkillRun(existingRuns: SkillRun[], newRun: SkillRun): SkillRun[] {
  const updated = [newRun, ...existingRuns];
  saveSkillRuns(updated);
  return updated;
}

export function clearCustomSkillRuns(seedRuns: SkillRun[]): SkillRun[] {
  saveSkillRuns(seedRuns);
  return seedRuns;
}
