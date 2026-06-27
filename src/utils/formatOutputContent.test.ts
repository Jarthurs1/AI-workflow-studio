import { describe, expect, it } from 'vitest';
import { shouldRenderAsNumberedList, splitSectionIntoItems } from './formatOutputContent';

describe('formatOutputContent', () => {
  it('splits user stories separated by dashes', () => {
    const content =
      'As a Whole Foods catering customer, I want catering on Amazon.com. Acceptance Hint: Verify navigation. - As a Whole Foods catering customer, I want to view items. Acceptance Hint: Ensure parity.';

    const items = splitSectionIntoItems(content);
    expect(items).toHaveLength(2);
    expect(items?.[0]).toContain('catering on Amazon.com');
  });

  it('splits user stories on paragraph breaks', () => {
    const content = 'As a customer, I want A.\n\nAs a customer, I want B.';
    expect(splitSectionIntoItems(content)).toHaveLength(2);
  });

  it('splits pre-numbered story blocks', () => {
    const content = '1. As a customer, I want A.\n\n2. As a customer, I want B.';
    expect(splitSectionIntoItems(content)).toEqual([
      'As a customer, I want A.',
      'As a customer, I want B.',
    ]);
  });

  it('detects numbered list rendering for story sections', () => {
    const content = 'As a customer, I want A.\n\nAs a customer, I want B.';
    expect(shouldRenderAsNumberedList('User stories with acceptance hints', content)).toBe(true);
  });

  it('splits inline numbered recommendations on one line', () => {
    const content =
      '1. Split the payment story into two parts. 2. Consider splitting scheduling into UI and backend. 3. Separate inventory sync into frontend and backend tasks.';

    expect(splitSectionIntoItems(content)).toEqual([
      'Split the payment story into two parts.',
      'Consider splitting scheduling into UI and backend.',
      'Separate inventory sync into frontend and backend tasks.',
    ]);
    expect(shouldRenderAsNumberedList('Split recommendations', content)).toBe(true);
  });

  it('splits inline numbered dependency notes', () => {
    const content =
      '1. Catering depends on marketing design approval. 2. Payment depends on Amazon API docs. 3. Scheduling relies on Whole Foods order systems. 4. Inventory depends on real-time feeds.';

    expect(splitSectionIntoItems(content)).toHaveLength(4);
    expect(shouldRenderAsNumberedList('Dependency notes', content)).toBe(true);
  });

  it('splits inline numbered user stories', () => {
    const content =
      '1. As a Whole Foods catering customer, I want a catering section on Amazon.com. Acceptance Hint: Verify navigation. 2. As a Whole Foods catering customer, I want Amazon Pay at checkout. Acceptance Hint: Validate checkout.';

    expect(splitSectionIntoItems(content)).toHaveLength(2);
    expect(shouldRenderAsNumberedList('User stories with acceptance hints', content)).toBe(true);
  });
});
