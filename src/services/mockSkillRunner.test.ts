import { describe, expect, it } from 'vitest';
import { workflowData } from '../data/mockData';
import { generateMockSkillOutput, isSkillInputValid, validateSkillInputs } from './mockSkillRunner';

const sampleSkill = workflowData.skills.find((skill) => skill.id === 'competitive-analysis-generator')!;

describe('mockSkillRunner', () => {
  it('generates structured output with summary and sections', () => {
    const output = generateMockSkillOutput(sampleSkill, {
      'Product Name': 'Streaming OS',
      'Target Market': 'Enterprise media',
      Competitors: 'RivalCo',
      'Strategic Question': 'Pricing',
    });

    expect(output.summary).toContain(sampleSkill.name);
    expect(output.recommendation).toBeTruthy();
    expect(Object.keys(output).length).toBeGreaterThan(2);
  });

  it('validates required inputs', () => {
    const errors = validateSkillInputs(sampleSkill, { 'Product Name': 'Streaming OS' });
    expect(errors.Competitors).toBeTruthy();
    expect(isSkillInputValid(sampleSkill, {})).toBe(false);
    expect(
      isSkillInputValid(sampleSkill, {
        'Product Name': 'Streaming OS',
        'Target Market': 'US',
        Competitors: 'Rival',
        'Strategic Question': 'Go to market',
      }),
    ).toBe(true);
  });
});
