import 'dotenv/config';
import express from 'express';
import OpenAI from 'openai';
import {
  buildRunSkillPrompt,
  hasConfiguredOpenAiKey,
  parseRunSkillResponse,
  validateRunSkillRequest,
} from './runSkill.js';
import { loadWorkflowData } from './workflowDataStore.js';

export const app = express();
const port = Number(process.env.PORT ?? 8788);

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_request, response) => {
  response.json({ ok: true });
});

app.get('/api/status', async (_request, response) => {
  let workflowStorage = {
    mode: 'local',
    available: false,
    warning: 'Workflow data has not been loaded yet.',
    detail: '',
  };

  try {
    const workflowResult = await loadWorkflowData();
    workflowStorage = workflowResult.storage;
  } catch (error) {
    workflowStorage = {
      mode: 'local',
      available: false,
      warning: error instanceof Error ? error.message : 'Unable to load workflow data.',
      detail: '',
    };
  }

  response.json({
    apiConnected: true,
    openAi: {
      connected: hasConfiguredOpenAiKey(),
      warning: hasConfiguredOpenAiKey()
        ? ''
        : 'OpenAI API key is not configured. Add OPENAI_API_KEY to the server environment.',
    },
    workflowStorage,
  });
});

app.get('/api/workflow-data', async (_request, response) => {
  try {
    const result = await loadWorkflowData();
    response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unable to load workflow data.';
    response.status(500).json({ error: message });
  }
});

app.post('/api/run-skill', async (request, response) => {
  if (!hasConfiguredOpenAiKey()) {
    response.status(503).json({
      error: 'OpenAI API key is not configured. Add OPENAI_API_KEY to the server environment.',
    });
    return;
  }

  const validation = validateRunSkillRequest(request.body);
  if (validation.error) {
    response.status(400).json({ error: validation.error });
    return;
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: 45_000,
  });

  const prompt = buildRunSkillPrompt(validation.payload);

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
      temperature: 0.3,
      max_completion_tokens: 4096,
      messages: [
        {
          role: 'system',
          content:
            'You are an enterprise AI workflow assistant. Produce polished, executive-ready structured output for business teams.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      response_format: { type: 'json_object' },
    });

    const message = completion.choices[0]?.message;
    const content = message?.content;
    const finishReason = completion.choices[0]?.finish_reason;

    let result;
    try {
      result = parseRunSkillResponse(content, validation.payload.outputFormat);
    } catch (parseError) {
      if (finishReason === 'length') {
        throw new Error(
          'OpenAI response was truncated before completion. Try reducing story count or simplifying inputs.',
        );
      }
      throw parseError;
    }

    response.json({
      skillId: validation.payload.skillId,
      skillName: validation.payload.skillName,
      ...result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to run skill with OpenAI.';
    response.status(502).json({ error: message });
  }
});

if (process.env.NODE_ENV !== 'test') {
  app.listen(port, () => {
    console.log(`Enterprise Product Operating System API listening on http://localhost:${port}`);
  });
}
