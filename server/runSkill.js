export function hasConfiguredOpenAiKey() {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  return Boolean(apiKey && apiKey !== 'your-openai-api-key-here');
}

export function validateRunSkillRequest(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object.' };
  }

  const skillId = sanitizeString(body.skillId);
  const skillName = sanitizeString(body.skillName);
  const purpose = sanitizeString(body.purpose);
  const promptInstructions = sanitizeString(body.promptInstructions);
  const outputFormat = sanitizeString(body.outputFormat);
  const userInputs = body.userInputs;

  if (!skillId) {
    return { error: 'skillId is required.' };
  }
  if (!skillName) {
    return { error: 'skillName is required.' };
  }
  if (!purpose) {
    return { error: 'purpose is required.' };
  }
  if (!promptInstructions) {
    return { error: 'promptInstructions is required.' };
  }
  if (!outputFormat) {
    return { error: 'outputFormat is required.' };
  }
  if (!isPlainObject(userInputs)) {
    return { error: 'userInputs must be an object of string values.' };
  }

  const sanitizedInputs = {};
  for (const [key, value] of Object.entries(userInputs)) {
    const inputKey = sanitizeString(key);
    if (!inputKey) {
      return { error: 'userInputs keys must be non-empty strings.' };
    }
    if (typeof value !== 'string') {
      return { error: `userInputs.${inputKey} must be a string.` };
    }
    sanitizedInputs[inputKey] = value.trim();
  }

  if (Object.keys(sanitizedInputs).length === 0) {
    return { error: 'userInputs must include at least one value.' };
  }

  for (const value of Object.values(sanitizedInputs)) {
    if (!value) {
      return { error: 'All userInputs values must be non-empty.' };
    }
  }

  return {
    payload: {
      skillId,
      skillName,
      purpose,
      promptInstructions,
      outputFormat,
      userInputs: sanitizedInputs,
    },
  };
}

export function getOutputSectionTitles(outputFormat) {
  return outputFormat
    .split(',')
    .map((section) => section.trim())
    .filter(Boolean);
}

export function buildRunSkillPrompt({ purpose, promptInstructions, outputFormat, userInputs, skillName }) {
  const formattedInputs = Object.entries(userInputs)
    .map(([key, value]) => `- ${key}: ${value}`)
    .join('\n');

  const sectionTitles = getOutputSectionTitles(outputFormat);

  return [
    `You are executing the enterprise AI skill "${skillName}".`,
    '',
    '## Skill Purpose',
    purpose,
    '',
    '## Prompt Instructions',
    promptInstructions,
    '',
    '## Required Output Format',
    outputFormat,
    '',
    '## User-Provided Inputs',
    formattedInputs,
    '',
    '## Response Requirements',
    '- Return only valid JSON with no markdown fences or commentary.',
    '- Use this exact top-level schema:',
    JSON.stringify(
      {
        summary: 'One-sentence executive summary of the result.',
        sections: sectionTitles.map((title) => ({
          title,
          content: 'Detailed string content for this section. Use markdown bullets when listing multiple items.',
        })),
      },
      null,
      2,
    ),
    '- Every section listed in the required output format must appear in sections.',
    '- Each section.content MUST be a single non-empty string (never an array or object).',
    '- When generating multiple user stories, number each story in the text as "1.", "2.", "3.", etc.',
    '- Base the response only on the provided inputs; do not invent confidential facts.',
  ].join('\n');
}

export function parseRunSkillResponse(content, outputFormat = '') {
  const textContent = coerceModelContent(content);
  if (!textContent) {
    throw new Error('OpenAI returned an empty response.');
  }

  const parsed = parseJsonFromModelContent(textContent);
  if (!parsed) {
    throw new Error('OpenAI returned a response that could not be parsed as JSON.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('OpenAI response must be a JSON object.');
  }

  const summary = sanitizeString(parsed.summary) || buildFallbackSummary(parsed);
  if (!summary) {
    throw new Error('OpenAI response is missing a summary field.');
  }

  let sections = normalizeSections(parsed.sections);

  if (sections.length === 0) {
    sections = buildSectionsFromPayload(parsed, outputFormat);
  }

  if (sections.length === 0) {
    throw new Error('OpenAI response must include at least one content section.');
  }

  return { summary, sections };
}

export function coerceModelContent(content) {
  if (typeof content === 'string') {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') {
          return part;
        }
        if (part && typeof part === 'object') {
          return typeof part.text === 'string' ? part.text : '';
        }
        return '';
      })
      .join('')
      .trim();
  }

  return '';
}

export function extractJsonCandidate(content) {
  const trimmed = content.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)(?:\s*```|$)/i);
  if (fencedMatch) {
    return fencedMatch[1].trim();
  }

  const start = trimmed.indexOf('{');
  if (start === -1) {
    return trimmed;
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < trimmed.length; index += 1) {
    const char = trimmed[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return trimmed.slice(start, index + 1);
      }
    }
  }

  return trimmed.slice(start);
}

export function normalizeJsonText(text) {
  return text
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/,\s*([}\]])/g, '$1');
}

export function repairTruncatedJson(text) {
  let result = normalizeJsonText(text.trim());
  let inString = false;
  let escaped = false;
  const closers = [];

  for (let index = 0; index < result.length; index += 1) {
    const char = result[index];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
    } else if (char === '{') {
      closers.push('}');
    } else if (char === '[') {
      closers.push(']');
    } else if (char === '}' || char === ']') {
      closers.pop();
    }
  }

  if (inString) {
    result += '"';
  }

  while (closers.length > 0) {
    result += closers.pop();
  }

  return result;
}

export function parseJsonFromModelContent(content) {
  const candidate = extractJsonCandidate(content);
  const attempts = [candidate, normalizeJsonText(candidate), repairTruncatedJson(candidate)];

  for (const attempt of attempts) {
    try {
      return JSON.parse(attempt);
    } catch {
      // Try the next normalization strategy.
    }
  }

  return null;
}

export function normalizeSections(sections) {
  if (!Array.isArray(sections)) {
    return [];
  }

  return sections
    .map((section, index) => normalizeSection(section, index))
    .filter((section) => section !== null);
}

export function normalizeSection(section, index) {
  if (!section || typeof section !== 'object' || Array.isArray(section)) {
    return null;
  }

  const title = sanitizeString(
    section.title ?? section.name ?? section.heading ?? section.label ?? `Section ${index + 1}`,
  );
  const rawContent =
    section.content ?? section.body ?? section.text ?? section.value ?? section.details ?? section.output;
  const content = normalizeSectionContent(rawContent);

  if (!title || !content) {
    return null;
  }

  return { title, content };
}

function formatStringContent(value) {
  const trimmed = value.trim();
  const inlineNumbered = splitInlineNumberedItems(trimmed);
  if (inlineNumbered) {
    return inlineNumbered.map((item, index) => `${index + 1}. ${item}`).join('\n\n');
  }

  const stories = trimmed
    .split(/\s+-\s+(?=As a\b)/i)
    .map((part) => part.replace(/^-\s*/, '').trim())
    .filter(Boolean);

  if (stories.length > 1) {
    return stories.map((story, index) => `${index + 1}. ${story}`).join('\n\n');
  }

  return trimmed;
}

function splitInlineNumberedItems(content) {
  if (!/(?:^|\s)\d+\.\s/.test(content)) {
    return null;
  }

  const parts = content
    .split(/(?:^|\s)(?=\d+\.\s)/)
    .map((part) => part.trim())
    .filter((part) => /^\d+\.\s/.test(part));

  if (parts.length < 2) {
    return null;
  }

  return parts.map((part) => part.replace(/^\d+\.\s*/, ''));
}

export function normalizeSectionContent(value) {
  if (typeof value === 'string') {
    return formatStringContent(value);
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        if (typeof item === 'string') {
          return `${index + 1}. ${item.trim()}`;
        }
        if (item && typeof item === 'object') {
          const label = sanitizeString(item.title ?? item.name ?? item.story ?? `Story ${index + 1}`);
          const body = normalizeSectionContent(
            item.content ?? item.body ?? item.text ?? item.description ?? item.value,
          );
          return body ? `${index + 1}. ${label}: ${body}` : `${index + 1}. ${JSON.stringify(item, null, 2)}`;
        }
        return `${index + 1}. ${JSON.stringify(item)}`;
      })
      .filter(Boolean)
      .join('\n\n');
  }

  if (value && typeof value === 'object') {
    return Object.entries(value)
      .map(([key, entry]) => {
        const normalized = normalizeSectionContent(entry);
        return normalized ? `${key}: ${normalized}` : '';
      })
      .filter(Boolean)
      .join('\n\n');
  }

  return '';
}

function buildSectionsFromPayload(parsed, outputFormat) {
  const reservedKeys = new Set(['summary', 'sections']);
  const sections = [];

  for (const title of getOutputSectionTitles(outputFormat)) {
    const content = findMatchingPayloadValue(parsed, title);
    if (content) {
      sections.push({ title, content });
    }
  }

  for (const [key, value] of Object.entries(parsed)) {
    if (reservedKeys.has(key)) {
      continue;
    }

    const content = normalizeSectionContent(value);
    if (content) {
      sections.push({ title: formatKeyAsTitle(key), content });
    }
  }

  return sections;
}

function findMatchingPayloadValue(parsed, title) {
  const normalizedTitle = title.toLowerCase();
  const slug = normalizedTitle.replace(/[^a-z0-9]+/g, '');

  for (const [key, value] of Object.entries(parsed)) {
    const normalizedKey = key.toLowerCase();
    const keySlug = normalizedKey.replace(/[^a-z0-9]+/g, '');

    if (
      normalizedKey === normalizedTitle ||
      keySlug === slug ||
      normalizedKey.includes(slug) ||
      slug.includes(keySlug)
    ) {
      const content = normalizeSectionContent(value);
      if (content) {
        return content;
      }
    }
  }

  return '';
}

function buildFallbackSummary(parsed) {
  for (const key of ['overview', 'executiveSummary', 'executive_summary', 'result']) {
    const value = sanitizeString(parsed[key]);
    if (value) {
      return value;
    }
  }

  return '';
}

function formatKeyAsTitle(key) {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function sanitizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
