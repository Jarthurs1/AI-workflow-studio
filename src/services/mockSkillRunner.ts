import type { Skill } from '../types';

function toSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function generateMockSkillOutput(
  skill: Skill,
  inputs: Record<string, string>,
): Record<string, string> {
  const primaryInput = Object.values(inputs).find((value) => value.trim().length > 0) ?? skill.task;
  const summary = `Generated ${skill.name} for ${primaryInput} with ${skill.outputFormat.split(',')[0]?.trim() ?? 'structured sections'}.`;

  const sections = skill.outputFormat.split(',').map((section) => section.trim());
  const output: Record<string, string> = { summary };

  sections.forEach((section, index) => {
    const key = toSlug(section) || `section-${index + 1}`;
    output[key] = buildSectionContent(section, skill, inputs);
  });

  output.recommendation =
    `Based on the provided inputs, proceed with the highest-impact path for ${skill.department} — ` +
    `${skill.task.toLowerCase()} aligned to ${primaryInput}.`;

  return output;
}

function buildSectionContent(
  section: string,
  skill: Skill,
  inputs: Record<string, string>,
): string {
  const context = Object.entries(inputs)
    .map(([key, value]) => `${key}: ${value}`)
    .join(' | ');

  return `${section} for ${skill.name}: ${context || 'No additional context provided.'}`;
}

export function validateSkillInputs(
  skill: Skill,
  inputs: Record<string, string>,
): Record<string, string> {
  const errors: Record<string, string> = {};

  skill.inputs.forEach((inputName) => {
    if (!inputs[inputName]?.trim()) {
      errors[inputName] = `${inputName} is required`;
    }
  });

  return errors;
}

export function isSkillInputValid(skill: Skill, inputs: Record<string, string>): boolean {
  return Object.keys(validateSkillInputs(skill, inputs)).length === 0;
}
