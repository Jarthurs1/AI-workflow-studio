export function getApiUnavailableMessage(status?: number): string {
  if (status === 502 || status === 503) {
    return 'The workflow API is not running. Start both servers with npm run dev.';
  }

  if (status === 404) {
    return 'The workflow API route was not found. Restart the app with npm run dev.';
  }

  return 'Unable to reach the workflow API. Start both servers with npm run dev.';
}

export async function readApiErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: string };
    if (payload.error?.trim()) {
      return payload.error.trim();
    }
  } catch {
    // Proxy or connection errors may return non-JSON bodies.
  }

  if (!response.ok) {
    return getApiUnavailableMessage(response.status);
  }

  return fallback;
}
