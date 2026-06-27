import type { RunSkillResponse } from '../types';
import { appendSkillRun, createSkillRun } from '../services/skillRunService';
import type { Skill, SkillRun } from '../types';

interface RecordSkillRunParams {
  skill: Skill;
  inputs: Record<string, string>;
  response: RunSkillResponse;
  output: Record<string, string>;
  user?: string;
}

export function recordSkillRun(
  existingRuns: SkillRun[],
  { skill, inputs, response, output, user }: RecordSkillRunParams,
): SkillRun[] {
  const newRun = createSkillRun(skill, inputs, output, user);
  newRun.outputSummary = response.summary;
  return appendSkillRun(existingRuns, newRun);
}
