import { describe, expect, it } from 'vitest';
import { workflowData } from '../data/mockData';
import { buildRunSkillRequest, RunSkillApiError, runSkillViaApi } from './runSkillApi';

describe('runSkillApi', () => {
  const skill = workflowData.skills[0];

  it('builds a backend request from an enterprise skill', () => {
    const request = buildRunSkillRequest(skill, {
      'Product Name': 'Streaming Platform',
      'Target Market': 'Enterprise media',
      Competitors: 'Competitor A, Competitor B',
      'Strategic Question': 'Where should we differentiate?',
    });

    expect(request.skillId).toBe(skill.id);
    expect(request.promptInstructions).toBe(skill.prompt);
    expect(request.purpose).toBe(skill.businessPurpose);
    expect(request.outputFormat).toBe(skill.expectedOutputs);
  });

  it('throws a typed error for failed API responses', async () => {
    const fetchImpl = async () =>
      ({
        ok: false,
        status: 503,
        json: async () => ({ error: 'OpenAI API key is not configured.' }),
      }) as Response;

    await expect(
      runSkillViaApi(
        buildRunSkillRequest(skill, {
          'Product Name': 'Acme',
          'Target Market': 'US',
          Competitors: 'Rival',
          'Strategic Question': 'Positioning',
        }),
        fetchImpl,
      ),
    ).rejects.toBeInstanceOf(RunSkillApiError);
  });
});
