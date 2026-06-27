import { describe, expect, it } from 'vitest';
import type { RunSkillResponse } from '../types';
import { buildSkillOutputFileName, generateSkillOutputPdf, sanitizeFileName } from './skillOutputExportService';

const sampleResponse: RunSkillResponse = {
  skillId: 'user-story-generator',
  skillName: 'User Story Generator',
  summary: 'Generated user stories for Amazon.com catering.',
  sections: [
    {
      title: 'User stories with acceptance hints',
      content:
        'As a Whole Foods catering customer, I want catering on Amazon.com. Acceptance Hint: Verify navigation.\n\nAs a Whole Foods catering customer, I want payment via Amazon. Acceptance Hint: Validate checkout.',
    },
    {
      title: 'Dependency notes',
      content: 'Requires catalog and payments platform APIs.',
    },
  ],
};

describe('skillOutputExportService', () => {
  it('sanitizes file names', () => {
    expect(sanitizeFileName('User Story Generator (Delivery)')).toBe('user-story-generator-delivery');
  });

  it('builds dated pdf file names', () => {
    const fileName = buildSkillOutputFileName('User Story Generator', new Date('2026-06-27T12:00:00.000Z'));
    expect(fileName).toBe('user-story-generator-2026-06-27.pdf');
  });

  it('generates a pdf blob for skill output', () => {
    const blob = generateSkillOutputPdf('User Story Generator', sampleResponse, {
      department: 'Delivery',
      exportedAt: new Date('2026-06-27T12:00:00.000Z'),
    });

    expect(blob.type).toBe('application/pdf');
    expect(blob.size).toBeGreaterThan(500);
  });
});
