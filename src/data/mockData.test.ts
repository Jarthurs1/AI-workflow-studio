import { describe, expect, it } from 'vitest';
import { countCategories, countMappedWorkflows, workflowData } from './mockData';

const expectedDepartments = [
  'Product Strategy',
  'Discovery',
  'Roadmap Management',
  'Delivery',
  'Stakeholder Management',
  'Release Management',
  'Program Management',
  'PMO & Governance',
  'Executive Reporting',
  'Customer Insights',
  'Product Operations',
  'Portfolio Management',
];

describe('mockData', () => {
  it('includes twelve product operating departments', () => {
    const names = workflowData.departments.map((department) => department.name);
    expect(names).toEqual(expectedDepartments);
  });

  it('maps enterprise skills across the product operating system', () => {
    expect(workflowData.skills.length).toBeGreaterThanOrEqual(60);
    for (const skill of workflowData.skills) {
      expect(skill.description).toBeTruthy();
      expect(skill.businessPurpose).toBeTruthy();
      expect(skill.complexity).toMatch(/low|medium|high/);
      expect(skill.tags.length).toBeGreaterThan(0);
    }
  });

  it('counts ontology categories and workflows', () => {
    expect(countCategories(workflowData.departments)).toBe(19);
    expect(countMappedWorkflows(workflowData.departments)).toBe(61);
  });

  it('includes realistic enterprise run history', () => {
    expect(workflowData.skillRuns.length).toBeGreaterThanOrEqual(10);
    expect(workflowData.skillRuns[0].user).toContain(',');
  });
});
