import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const localWorkflowDataPath = path.join(projectRoot, 'data', 'workflow-data.json');

export const DEFAULT_WORKFLOW_BUCKET = 'enterprise-ai-workflow-studio-jha';
export const DEFAULT_WORKFLOW_DATA_KEY = 'workflow-data/workflow-data.json';

export function getWorkflowS3Config(environment = process.env) {
  return {
    bucket: environment.WORKFLOW_BUCKET?.trim() || DEFAULT_WORKFLOW_BUCKET,
    key: environment.WORKFLOW_DATA_KEY?.trim() || DEFAULT_WORKFLOW_DATA_KEY,
    region: environment.AWS_REGION?.trim() || environment.AWS_DEFAULT_REGION?.trim() || 'us-east-1',
  };
}

export function validateWorkflowDataPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new Error('Workflow data must be a JSON object.');
  }

  if (!Array.isArray(payload.departments)) {
    throw new Error('Workflow data is missing a departments array.');
  }

  if (!Array.isArray(payload.skills)) {
    throw new Error('Workflow data is missing a skills array.');
  }

  if (!Array.isArray(payload.skillRuns)) {
    throw new Error('Workflow data is missing a skillRuns array.');
  }

  return {
    departments: payload.departments,
    skills: payload.skills,
    skillRuns: payload.skillRuns,
  };
}

export async function readLocalWorkflowData() {
  const raw = await readFile(localWorkflowDataPath, 'utf8');
  return validateWorkflowDataPayload(JSON.parse(raw));
}

export async function readWorkflowDataFromS3(s3Client, bucket, key) {
  try {
    const object = await s3Client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const body = await object.Body?.transformToString?.();

    if (!body?.trim()) {
      throw new Error('Workflow data object in S3 is empty.');
    }

    return validateWorkflowDataPayload(JSON.parse(body));
  } catch (error) {
    if (error?.name === 'NoSuchBucket') {
      throw new Error(`S3 bucket "${bucket}" was not found.`);
    }

    if (error?.name === 'NoSuchKey' || error?.$metadata?.httpStatusCode === 404) {
      throw new Error(`Workflow data object s3://${bucket}/${key} was not found.`);
    }

    if (error?.name === 'AccessDenied') {
      throw new Error(`Access denied reading s3://${bucket}/${key}.`);
    }

    throw error;
  }
}

export async function loadWorkflowData(environment = process.env) {
  const { bucket, key, region } = getWorkflowS3Config(environment);
  const s3Client = new S3Client({ region });

  try {
    const data = await readWorkflowDataFromS3(s3Client, bucket, key);

    return {
      data,
      storage: {
        mode: 's3',
        available: true,
        warning: '',
        detail: `Loaded workflow data from s3://${bucket}/${key}.`,
        bucket,
        key,
        region,
      },
    };
  } catch (s3Error) {
    const s3Message = s3Error instanceof Error ? s3Error.message : 'Unable to read workflow data from S3.';

    try {
      const data = await readLocalWorkflowData();

      return {
        data,
        storage: {
          mode: 'local',
          available: true,
          warning: `Using bundled local workflow data because S3 is unavailable (${s3Message}).`,
          detail: `Loaded workflow data from ${localWorkflowDataPath}.`,
          bucket,
          key,
          region,
        },
      };
    } catch (localError) {
      const localMessage = localError instanceof Error ? localError.message : 'Unable to read local workflow data.';

      throw new Error(`${s3Message} Local fallback also failed: ${localMessage}`);
    }
  }
}
