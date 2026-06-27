import 'dotenv/config';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { applyPublishedSkillStatuses } from '../data/publishedSkillNames.js';
import { DEFAULT_WORKFLOW_BUCKET, DEFAULT_WORKFLOW_DATA_KEY, getWorkflowS3Config } from '../server/workflowDataStore.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
  const workflowDataPath = path.join(projectRoot, 'data', 'workflow-data.json');

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const { bucket, key, region } = getWorkflowS3Config();
  const raw = await readFile(workflowDataPath, 'utf8');
  const data = JSON.parse(raw);

  applyPublishedSkillStatuses(data.skills);
  const body = `${JSON.stringify(data, null, 2)}\n`;
  await writeFile(workflowDataPath, body, 'utf8');

  if (isDryRun) {
    console.log(`Validated ${workflowDataPath}.`);
    console.log(`Would upload workflow data to s3://${bucket}/${key} in ${region}.`);
    return;
  }

  const s3Client = new S3Client({ region });

  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: 'application/json',
    }),
  );

  console.log(`Uploaded workflow data to s3://${bucket}/${key}.`);
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Workflow data upload failed: ${message}`);
  process.exitCode = 1;
});
