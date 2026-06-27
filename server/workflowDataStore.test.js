import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WORKFLOW_BUCKET,
  DEFAULT_WORKFLOW_DATA_KEY,
  getWorkflowS3Config,
  validateWorkflowDataPayload,
} from './workflowDataStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const localWorkflowDataPath = path.join(__dirname, '..', 'data', 'workflow-data.json');

describe('workflowDataStore', () => {
  it('uses default bucket and key configuration', () => {
    const config = getWorkflowS3Config({});
    expect(config.bucket).toBe(DEFAULT_WORKFLOW_BUCKET);
    expect(config.key).toBe(DEFAULT_WORKFLOW_DATA_KEY);
    expect(config.region).toBe('us-east-1');
  });

  it('validates workflow data shape', async () => {
    const raw = await readFile(localWorkflowDataPath, 'utf8');
    const payload = validateWorkflowDataPayload(JSON.parse(raw));

    expect(payload.departments.length).toBeGreaterThan(0);
    expect(payload.skills.length).toBeGreaterThan(0);
    expect(Array.isArray(payload.skillRuns)).toBe(true);
  });

  it('rejects invalid workflow payloads', () => {
    expect(() => validateWorkflowDataPayload(null)).toThrow(/JSON object/i);
    expect(() => validateWorkflowDataPayload({ departments: [] })).toThrow(/skills/i);
  });
});
