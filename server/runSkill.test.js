import { describe, expect, it } from 'vitest';
import {
  buildRunSkillPrompt,
  coerceModelContent,
  extractJsonCandidate,
  normalizeSection,
  normalizeSectionContent,
  parseJsonFromModelContent,
  parseRunSkillResponse,
  repairTruncatedJson,
  validateRunSkillRequest,
} from './runSkill.js';

const samplePayload = {
  skillId: 'competitive-analysis-skill',
  skillName: 'Competitive Analysis Brief',
  purpose: 'Create a concise competitor brief for product decision-making.',
  promptInstructions: 'Act as a senior product strategist.',
  outputFormat: 'Executive summary, comparison table, risks, recommendation.',
  userInputs: {
    Company: 'Acme Analytics',
    Competitors: 'DataPulse, InsightHub',
    Market: 'B2B SaaS analytics',
    'Decision Needed': 'Q3 positioning refresh',
  },
};

const userStoryOutputFormat =
  'User stories with acceptance hints, split recommendations, dependency notes.';

describe('validateRunSkillRequest', () => {
  it('accepts a valid request payload', () => {
    const result = validateRunSkillRequest(samplePayload);
    expect(result.error).toBeUndefined();
    expect(result.payload?.skillId).toBe(samplePayload.skillId);
  });

  it('rejects missing user inputs', () => {
    const result = validateRunSkillRequest({ ...samplePayload, userInputs: {} });
    expect(result.error).toContain('userInputs');
  });
});

describe('buildRunSkillPrompt', () => {
  it('includes purpose, instructions, format, and inputs', () => {
    const prompt = buildRunSkillPrompt(samplePayload);
    expect(prompt).toContain(samplePayload.purpose);
    expect(prompt).toContain(samplePayload.promptInstructions);
    expect(prompt).toContain(samplePayload.outputFormat);
    expect(prompt).toContain('Acme Analytics');
    expect(prompt).toContain('Executive summary');
    expect(prompt).toContain('single non-empty string');
  });
});

describe('normalizeSectionContent', () => {
  it('converts story arrays into readable text', () => {
    const content = normalizeSectionContent([
      { title: 'Story 1', content: 'As a customer, I want catering checkout.' },
      'As a customer, I want order tracking.',
    ]);

    expect(content).toContain('Story 1');
    expect(content).toContain('catering checkout');
    expect(content).toContain('order tracking');
  });

  it('formats inline numbered strings with paragraph breaks', () => {
    const content = normalizeSectionContent(
      '1. First recommendation here. 2. Second recommendation here. 3. Third recommendation here.',
    );

    expect(content).toContain('1. First recommendation here.');
    expect(content).toContain('\n\n2. Second recommendation here.');
    expect(content).toContain('\n\n3. Third recommendation here.');
  });
});

describe('normalizeSection', () => {
  it('accepts alternate section field names', () => {
    expect(normalizeSection({ name: 'User stories', body: 'Story details here.' }, 0)).toEqual({
      title: 'User stories',
      content: 'Story details here.',
    });
  });
});

describe('parseRunSkillResponse', () => {
  it('parses structured JSON from OpenAI', () => {
    const parsed = parseRunSkillResponse(
      JSON.stringify({
        summary: 'Brief complete.',
        sections: [
          { title: 'Executive summary', content: 'Acme leads on integrations.' },
          { title: 'Recommendation', content: 'Focus on enterprise analytics.' },
        ],
      }),
    );

    expect(parsed.summary).toBe('Brief complete.');
    expect(parsed.sections).toHaveLength(2);
  });

  it('normalizes array-based section content from OpenAI', () => {
    const parsed = parseRunSkillResponse(
      JSON.stringify({
        summary: 'Generated five user stories.',
        sections: [
          {
            title: 'User stories with acceptance hints',
            content: [
              'As a Whole Foods customer, I want a catering section so I can order party trays.',
              'As a customer, I want Amazon Pay at checkout so I can complete payment quickly.',
            ],
          },
          { title: 'split recommendations', content: 'Split payment integration into its own story.' },
          { title: 'dependency notes', content: 'Requires catalog and payments platform APIs.' },
        ],
      }),
      userStoryOutputFormat,
    );

    expect(parsed.sections).toHaveLength(3);
    expect(parsed.sections[0].content).toContain('catering section');
  });

  it('rejects invalid JSON payloads', () => {
    expect(() => parseRunSkillResponse('not-json')).toThrow(/parsed as JSON/i);
  });

  it('parses JSON wrapped in markdown fences', () => {
    const parsed = parseRunSkillResponse(
      '```json\n' +
        JSON.stringify({
          summary: 'Brief complete.',
          sections: [{ title: 'Executive summary', content: 'Ready for review.' }],
        }) +
        '\n```',
    );

    expect(parsed.summary).toBe('Brief complete.');
    expect(parsed.sections[0].content).toBe('Ready for review.');
  });

  it('parses JSON with preamble text', () => {
    const parsed = parseRunSkillResponse(
      'Here is the requested output:\n' +
        JSON.stringify({
          summary: 'Generated stories.',
          sections: [{ title: 'User stories with acceptance hints', content: '1. Story one.' }],
        }),
    );

    expect(parsed.summary).toBe('Generated stories.');
  });

  it('repairs trailing commas and truncated JSON', () => {
    const truncated =
      '{"summary":"Generated stories.","sections":[{"title":"User stories with acceptance hints","content":"1. Story one.';

    const parsed = parseRunSkillResponse(truncated, userStoryOutputFormat);
    expect(parsed.summary).toBe('Generated stories.');
    expect(parsed.sections[0].content).toContain('Story one');
  });
});

describe('parseJsonFromModelContent', () => {
  it('extracts balanced JSON objects from mixed content', () => {
    const jsonText = extractJsonCandidate('Result:\n{"summary":"ok","sections":[]}');
    expect(jsonText).toBe('{"summary":"ok","sections":[]}');
    expect(parseJsonFromModelContent(jsonText)?.summary).toBe('ok');
  });

  it('coerces array-based model content', () => {
    expect(coerceModelContent([{ text: '{"summary":"ok","sections":[]}' }])).toContain('"summary"');
  });

  it('repairs truncated objects', () => {
    const repaired = repairTruncatedJson('{"summary":"ok","sections":[{"title":"A","content":"Story');
    expect(JSON.parse(repaired).summary).toBe('ok');
  });
});
