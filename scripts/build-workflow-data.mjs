import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyPublishedSkillStatuses } from '../data/publishedSkillNames.js';
import { buildWorkflowData } from '../data/enterpriseSeedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputPath = path.join(__dirname, '..', 'data', 'workflow-data.json');

const data = buildWorkflowData();
applyPublishedSkillStatuses(data.skills);

await writeFile(outputPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');

console.log(
  `Built workflow-data.json with ${data.departments.length} departments, ${data.skills.length} skills, ${data.skillRuns.length} runs.`,
);
