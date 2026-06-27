import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildWorkflowData } from '../data/enterpriseSeedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputPath = path.join(__dirname, '..', 'data', 'workflow-data.json');

await writeFile(outputPath, `${JSON.stringify(buildWorkflowData(), null, 2)}\n`, 'utf8');
console.log(`Exported workflow data to ${outputPath}.`);
