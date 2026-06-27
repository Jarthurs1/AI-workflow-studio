import { describe, expect, it } from 'vitest';
import { workflowData } from '../data/mockData';
import { isApiUnavailableWarning, loadWorkflowDataFromApi } from './workflowDataService';

describe('workflowDataService', () => {
  it('loads workflow data from the API when available', async () => {
    const fetchImpl = async () =>
      ({
        ok: true,
        json: async () => ({
          data: {
            departments: workflowData.departments,
            skills: workflowData.skills,
            skillRuns: workflowData.skillRuns,
          },
          storage: {
            mode: 's3',
            available: true,
            warning: '',
            detail: 'Loaded from S3.',
            bucket: 'enterprise-ai-workflow-studio-jha',
            key: 'workflow-data/workflow-data.json',
            region: 'us-east-1',
          },
        }),
      }) as Response;

    const result = await loadWorkflowDataFromApi(fetchImpl);
    expect(result.storage.mode).toBe('s3');
    expect(result.data.skills.length).toBe(workflowData.skills.length);
  });

  it('falls back to bundled local data when the API fails', async () => {
    const fetchImpl = async () =>
      ({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Server error' }),
      }) as Response;

    const result = await loadWorkflowDataFromApi(fetchImpl);
    expect(result.storage.mode).toBe('local');
    expect(result.storage.warning).toContain('bundled local workflow data');
    expect(result.data.departments.length).toBeGreaterThan(0);
  });

  it('detects API-unavailable warnings', () => {
    expect(isApiUnavailableWarning('Using bundled local workflow data because the API is unavailable (x).')).toBe(
      true,
    );
    expect(isApiUnavailableWarning('Using bundled local workflow data because S3 is unavailable.')).toBe(false);
  });
});
