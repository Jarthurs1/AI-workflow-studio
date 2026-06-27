import { describe, expect, it } from 'vitest';
import { workflowData } from '../data/mockData';
import { recordSkillRun } from './recordSkillRun';

describe('recordSkillRun', () => {
  it('stores the API summary on the saved run', () => {
    const skill = workflowData.skills[0];
    const response = {
      skillId: skill.id,
      skillName: skill.name,
      summary: 'Executive brief generated.',
      sections: [{ title: 'Recommendation', content: 'Proceed with launch.' }],
    };

    const updated = recordSkillRun(workflowData.skillRuns, {
      skill,
      inputs: {
        'Product Name': 'Streaming OS',
        'Target Market': 'US',
        Competitors: 'Rival',
        'Strategic Question': 'Launch',
      },
      response,
      output: { summary: response.summary, recommendation: 'Proceed with launch.' },
    });

    expect(updated[0].outputSummary).toBe('Executive brief generated.');
    expect(updated[0].skillName).toBe(skill.name);
  });
});
