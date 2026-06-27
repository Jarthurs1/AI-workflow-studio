import { describe, expect, it } from 'vitest';
import { getApiUnavailableMessage, readApiErrorMessage } from './apiClient';

describe('apiClient', () => {
  it('returns actionable guidance for proxy failures', () => {
    expect(getApiUnavailableMessage(502)).toContain('npm run dev');
  });

  it('reads API error payloads when present', async () => {
    const response = {
      ok: false,
      status: 503,
      json: async () => ({ error: 'OpenAI API key is not configured.' }),
    } as Response;

    await expect(readApiErrorMessage(response, 'fallback')).resolves.toBe(
      'OpenAI API key is not configured.',
    );
  });
});
