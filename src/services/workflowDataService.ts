import { getApiUnavailableMessage, readApiErrorMessage } from './apiClient';
import { workflowData as localWorkflowData } from '../data/mockData';
import type { WorkflowDataResult, WorkflowStorageStatus } from '../types/workflowStorage';

function isWorkflowDataResult(value: unknown): value is WorkflowDataResult {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as WorkflowDataResult;
  return (
    Boolean(candidate.data) &&
    Array.isArray(candidate.data.departments) &&
    Array.isArray(candidate.data.skills) &&
    Array.isArray(candidate.data.skillRuns) &&
    Boolean(candidate.storage) &&
    typeof candidate.storage.mode === 'string'
  );
}

function buildLocalStorageStatus(warning: string, detail: string): WorkflowStorageStatus {
  return {
    mode: 'local',
    available: true,
    warning,
    detail,
  };
}

export function isApiUnavailableWarning(warning: string): boolean {
  return /api is unavailable|unable to reach the workflow api/i.test(warning);
}

export async function loadWorkflowDataFromApi(
  fetchImpl: typeof fetch = fetch,
): Promise<WorkflowDataResult> {
  try {
    let response: Response;

    try {
      response = await fetchImpl('/api/workflow-data');
    } catch {
      throw new Error(getApiUnavailableMessage());
    }

    if (!response.ok) {
      const message = await readApiErrorMessage(response, 'The workflow data API is unavailable.');
      throw new Error(message);
    }

    const result = (await response.json()) as unknown;

    if (!isWorkflowDataResult(result)) {
      throw new Error('The workflow data API returned an unexpected response.');
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load workflow data from the API.';

    return {
      data: {
        departments: localWorkflowData.departments,
        skills: localWorkflowData.skills,
        skillRuns: localWorkflowData.skillRuns,
      },
      storage: buildLocalStorageStatus(
        `Using bundled local workflow data because the API is unavailable (${message}).`,
        'Loaded workflow data from bundled local JSON.',
      ),
    };
  }
}
