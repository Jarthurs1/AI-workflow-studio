import type { DashboardMetrics, Skill, SkillRun, WorkflowData } from '../types';
import { countCategories, countMappedWorkflows } from '../data/mockData';

const MONTHLY_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;

export function computeDashboardMetrics(data: WorkflowData): DashboardMetrics {
  const totalSkillRuns = data.skillRuns.length;
  const totalMinutesSaved = data.skillRuns.reduce((sum, run) => sum + run.estimatedTimeSavedMinutes, 0);
  const monthlySkillRuns = getMonthlySkillRuns(data.skillRuns).length;
  const totalTasks = countMappedWorkflows(data.departments);
  const automatedTasks = countAutomatedTasks(data);
  const publishedSkills = data.skills.filter((skill) => skill.status === 'published');
  const adoptedSkillIds = new Set(data.skillRuns.map((run) => run.skillId));

  return {
    totalDepartments: data.departments.length,
    totalCategories: countCategories(data.departments),
    totalMappedWorkflows: totalTasks,
    totalSkills: data.skills.length,
    monthlySkillRuns,
    totalSkillRuns,
    estimatedHoursSaved: Math.round((totalMinutesSaved / 60) * 10) / 10,
    automationCoverage: totalTasks > 0 ? Math.round((automatedTasks / totalTasks) * 100) : 0,
    adoptionRate:
      publishedSkills.length > 0
        ? Math.round((publishedSkills.filter((skill) => adoptedSkillIds.has(skill.id)).length / publishedSkills.length) * 100)
        : 0,
    topSkills: getTopSkills(data, 5),
    recentlyUpdatedSkills: getRecentlyUpdatedSkills(data.skills, 5),
    highestRoiSkills: getHighestRoiSkills(data, 5),
    mostUsedDepartments: getMostUsedDepartments(data, 6),
  };
}

function countAutomatedTasks(data: WorkflowData): number {
  const coveredTasks = new Set(
    data.skills.map((skill) => `${skill.department}::${skill.category}::${skill.task}`),
  );

  let count = 0;
  for (const department of data.departments) {
    for (const category of department.categories) {
      for (const task of category.tasks) {
        if (coveredTasks.has(`${department.name}::${category.name}::${task.name}`)) {
          count += 1;
        }
      }
    }
  }

  return count;
}

export function getMonthlySkillRuns(runs: SkillRun[], referenceDate = new Date()): SkillRun[] {
  const cutoff = referenceDate.getTime() - MONTHLY_WINDOW_MS;
  return runs.filter((run) => new Date(run.ranAt).getTime() >= cutoff);
}

export function getTopSkills(data: WorkflowData, limit: number): DashboardMetrics['topSkills'] {
  const counts = new Map<string, { skill: Skill; count: number }>();

  for (const run of data.skillRuns) {
    const skill = data.skills.find((item) => item.id === run.skillId);
    if (!skill) {
      continue;
    }

    const current = counts.get(skill.id) ?? { skill, count: 0 };
    current.count += 1;
    counts.set(skill.id, current);
  }

  return [...counts.values()]
    .sort((left, right) => right.count - left.count)
    .slice(0, limit)
    .map(({ skill, count }) => ({
      skillId: skill.id,
      skillName: skill.name,
      department: skill.department,
      value: count,
      label: `${count} runs`,
    }));
}

export function getRecentlyUpdatedSkills(skills: Skill[], limit: number): Skill[] {
  return [...skills].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, limit);
}

export function getHighestRoiSkills(data: WorkflowData, limit: number): DashboardMetrics['highestRoiSkills'] {
  const roi = new Map<string, { skill: Skill; minutes: number }>();

  for (const run of data.skillRuns) {
    const skill = data.skills.find((item) => item.id === run.skillId);
    if (!skill) {
      continue;
    }

    const current = roi.get(skill.id) ?? { skill, minutes: 0 };
    current.minutes += run.estimatedTimeSavedMinutes;
    roi.set(skill.id, current);
  }

  return [...roi.values()]
    .sort((left, right) => right.minutes - left.minutes)
    .slice(0, limit)
    .map(({ skill, minutes }) => ({
      skillId: skill.id,
      skillName: skill.name,
      department: skill.department,
      value: minutes,
      label: formatMinutesAsTime(minutes),
    }));
}

export function getMostUsedDepartments(data: WorkflowData, limit: number): DashboardMetrics['mostUsedDepartments'] {
  const usage = new Map<string, number>();

  for (const run of data.skillRuns) {
    usage.set(run.department, (usage.get(run.department) ?? 0) + 1);
  }

  return [...usage.entries()]
    .map(([department, runCount]) => ({
      department,
      runCount,
      skillCount: data.skills.filter((skill) => skill.department === department).length,
    }))
    .sort((left, right) => right.runCount - left.runCount)
    .slice(0, limit);
}

export function getRecentSkillRuns(runs: SkillRun[], limit = 5): SkillRun[] {
  return [...runs].sort((a, b) => new Date(b.ranAt).getTime() - new Date(a.ranAt).getTime()).slice(0, limit);
}

export function getSkillById(skills: Skill[], skillId: string): Skill | undefined {
  return skills.find((skill) => skill.id === skillId);
}

export function formatRelativeDate(isoDate: string): string {
  const date = new Date(isoDate);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffHours < 1) {
    return 'Just now';
  }
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatMinutesAsTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

export function formatPercent(value: number): string {
  return `${value}%`;
}
