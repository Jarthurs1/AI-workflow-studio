import { describe, expect, it } from 'vitest';
import { workflowData } from '../data/mockData';
import { appendSkillRun, createSkillRun, loadSkillRuns } from './skillRunService';

describe('skillRunService', () => {
  it('creates a skill run with provided output summary', () => {
    const skill = workflowData.skills[0];
    const output = {
      summary: 'Generated competitive brief.',
      recommendation: 'Focus on enterprise positioning.',
    };
    const run = createSkillRun(
      skill,
      {
        'Product Name': 'Streaming OS',
        'Target Market': 'Enterprise media',
        Competitors: 'Rival',
        'Strategic Question': 'Launch timing',
      },
      output,
      'Test User',
    );

    expect(run.skillId).toBe(skill.id);
    expect(run.user).toBe('Test User');
    expect(run.outputSummary).toBe(output.summary);
    expect(run.estimatedTimeSavedMinutes).toBe(skill.estimatedTimeSavedMinutes);
  });

  it('appends runs with newest first', () => {
    const skill = workflowData.skills[1];
    const newRun = createSkillRun(
      skill,
      {
        'Research Objective': 'Onboarding friction',
        'Interview Notes': 'Notes',
        Segment: 'Enterprise admin',
        'Open Questions': 'None',
      },
      { summary: 'Research synthesis complete.' },
    );
    const updated = appendSkillRun(workflowData.skillRuns, newRun);

    expect(updated[0].id).toBe(newRun.id);
    expect(updated.length).toBe(workflowData.skillRuns.length + 1);
  });

  it('loads seed runs when storage is unavailable', () => {
    const runs = loadSkillRuns(workflowData.skillRuns);
    expect(runs.length).toBe(workflowData.skillRuns.length);
  });
});
