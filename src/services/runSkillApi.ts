import { getApiUnavailableMessage } from './apiClient';
import type { RunSkillRequest, RunSkillResponse, Skill } from '../types';

export class RunSkillApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'RunSkillApiError';
    this.status = status;
  }
}

export function buildRunSkillRequest(skill: Skill, userInputs: Record<string, string>): RunSkillRequest {
  return {
    skillId: skill.id,
    skillName: skill.name,
    purpose: skill.businessPurpose,
    promptInstructions: skill.prompt,
    outputFormat: skill.expectedOutputs,
    userInputs,
  };
}

export function runSkillResponseToOutput(response: RunSkillResponse): Record<string, string> {
  const output: Record<string, string> = {
    summary: response.summary,
  };

  for (const section of response.sections) {
    output[toOutputKey(section.title)] = section.content;
  }

  return output;
}

export async function runSkillViaApi(
  request: RunSkillRequest,
  fetchImpl: typeof fetch = fetch,
): Promise<RunSkillResponse> {
  let response: Response;

  try {
    response = await fetchImpl('/api/run-skill', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  } catch {
    throw new RunSkillApiError(getApiUnavailableMessage(), 0);
  }

  const payload = (await response.json().catch(() => ({}))) as RunSkillResponse & { error?: string };

  if (!response.ok) {
    const message = payload.error ?? getApiUnavailableMessage(response.status);
    throw new RunSkillApiError(message, response.status);
  }

  if (!payload.summary || !Array.isArray(payload.sections)) {
    throw new RunSkillApiError('The server returned an invalid skill response.', 502);
  }

  return payload;
}

function toOutputKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
