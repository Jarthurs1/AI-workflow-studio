const USER_STORY_PREFIX = /^as a\b/i;
const NUMBERED_ITEM_PREFIX = /^\d+\.\s/;
const NUMBERED_ITEM_MARKER = /(?:^|[\s\n])\d+\.\s/;

function stripNumberPrefix(value: string): string {
  return value.replace(/^\d+\.\s*/, '');
}

function splitInlineNumberedItems(content: string): string[] | null {
  if (!NUMBERED_ITEM_MARKER.test(content)) {
    return null;
  }

  const parts = content
    .split(/(?:^|\s)(?=\d+\.\s)/)
    .map((part) => part.trim())
    .filter((part) => NUMBERED_ITEM_PREFIX.test(part));

  if (parts.length < 2) {
    return null;
  }

  return parts.map(stripNumberPrefix);
}

function splitLineNumberedItems(content: string): string[] | null {
  const parts = content
    .split(/\n+/)
    .map((part) => part.trim())
    .filter((part) => NUMBERED_ITEM_PREFIX.test(part));

  if (parts.length < 2) {
    return null;
  }

  return parts.map(stripNumberPrefix);
}

function splitParagraphNumberedItems(content: string): string[] | null {
  const parts = content
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter((part) => NUMBERED_ITEM_PREFIX.test(part));

  if (parts.length < 2) {
    return null;
  }

  return parts.map(stripNumberPrefix);
}

export function splitSectionIntoItems(content: string): string[] | null {
  const trimmed = content.trim();
  if (!trimmed) {
    return null;
  }

  const inlineNumbered = splitInlineNumberedItems(trimmed);
  if (inlineNumbered) {
    return inlineNumbered;
  }

  const paragraphNumbered = splitParagraphNumberedItems(trimmed);
  if (paragraphNumbered) {
    return paragraphNumbered;
  }

  const lineNumbered = splitLineNumberedItems(trimmed);
  if (lineNumbered) {
    return lineNumbered;
  }

  const dashParts = trimmed
    .split(/\s+-\s+(?=As a\b)/i)
    .map((part) => part.replace(/^-\s*/, '').trim())
    .filter(Boolean);

  if (dashParts.length > 1) {
    return dashParts;
  }

  if (!NUMBERED_ITEM_PREFIX.test(trimmed)) {
    const storyParts = splitUserStories(trimmed);
    if (storyParts.length > 1) {
      return storyParts;
    }
  }

  const paragraphParts = trimmed
    .split(/\n\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (paragraphParts.length > 1) {
    return paragraphParts.map(stripNumberPrefix);
  }

  return null;
}

function splitUserStories(content: string): string[] {
  return content
    .split(/(?=As a\b)/i)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function shouldRenderAsNumberedList(title: string, content: string): boolean {
  const items = splitSectionIntoItems(content);
  if (!items || items.length < 2) {
    return false;
  }

  if (NUMBERED_ITEM_MARKER.test(content)) {
    return true;
  }

  const titleLooksLikeStories = /user stor|stories|backlog|acceptance/i.test(title);
  const contentLooksLikeStories = items.some((item) => USER_STORY_PREFIX.test(item));

  return titleLooksLikeStories || contentLooksLikeStories;
}
