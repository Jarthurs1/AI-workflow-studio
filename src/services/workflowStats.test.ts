import { describe, expect, it } from 'vitest';
import { countMappedWorkflows, workflowData } from '../data/mockData';
import {
  computeDashboardMetrics,
  formatMinutesAsTime,
  formatPercent,
  formatRelativeDate,
  getRecentSkillRuns,
  getSkillById,
} from './workflowStats';

describe('workflowStats', () => {
  it('computes product operating dashboard metrics', () => {
    const metrics = computeDashboardMetrics(workflowData);

    expect(metrics.totalDepartments).toBe(12);
    expect(metrics.totalCategories).toBe(19);
    expect(metrics.totalMappedWorkflows).toBe(countMappedWorkflows(workflowData.departments));
    expect(metrics.totalSkills).toBe(workflowData.skills.length);
    expect(metrics.monthlySkillRuns).toBeGreaterThan(0);
    expect(metrics.automationCoverage).toBeGreaterThan(0);
    expect(metrics.topSkills.length).toBeGreaterThan(0);
    expect(metrics.recentlyUpdatedSkills.length).toBeGreaterThan(0);
  });

  it('returns recent runs in descending date order', () => {
    const recent = getRecentSkillRuns(workflowData.skillRuns, 3);
    expect(recent).toHaveLength(3);
    expect(new Date(recent[0].ranAt).getTime()).toBeGreaterThanOrEqual(new Date(recent[1].ranAt).getTime());
  });

  it('formats time, dates, and percentages', () => {
    expect(formatMinutesAsTime(90)).toBe('1h 30m');
    expect(formatMinutesAsTime(45)).toBe('45m');
    expect(formatRelativeDate(new Date().toISOString())).toBe('Just now');
    expect(formatPercent(72)).toBe('72%');
  });

  it('finds skill by id', () => {
    const skill = getSkillById(workflowData.skills, 'competitive-analysis-generator');
    expect(skill?.name).toBe('Competitive Analysis Generator');
  });
});
