export type SkillStatus = 'draft' | 'review' | 'published' | 'deprecated';
export type SkillComplexity = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
  tasks: Task[];
}

export interface Department {
  id: string;
  name: string;
  categories: Category[];
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  businessPurpose: string;
  purpose: string;
  department: string;
  category: string;
  task: string;
  inputs: string[];
  expectedOutputs: string;
  outputFormat: string;
  prompt: string;
  owner: string;
  version: string;
  estimatedTimeSavedMinutes: number;
  complexity: SkillComplexity;
  status: SkillStatus;
  tags: string[];
  updatedAt: string;
}

export interface SkillRun {
  id: string;
  skillId: string;
  skillName: string;
  department: string;
  user: string;
  ranAt: string;
  outputSummary: string;
  estimatedTimeSavedMinutes: number;
  inputs: Record<string, string>;
  output: Record<string, string>;
}

export interface RunSkillSection {
  title: string;
  content: string;
}

export interface RunSkillResponse {
  skillId: string;
  skillName: string;
  summary: string;
  sections: RunSkillSection[];
}

export interface RunSkillRequest {
  skillId: string;
  skillName: string;
  purpose: string;
  promptInstructions: string;
  outputFormat: string;
  userInputs: Record<string, string>;
}

export interface WorkflowData {
  departments: Department[];
  skills: Skill[];
  skillRuns: SkillRun[];
}

export interface SkillInsight {
  skillId: string;
  skillName: string;
  department: string;
  value: number;
  label: string;
}

export interface DepartmentUsage {
  department: string;
  runCount: number;
  skillCount: number;
}

export interface DashboardMetrics {
  totalDepartments: number;
  totalCategories: number;
  totalMappedWorkflows: number;
  totalSkills: number;
  monthlySkillRuns: number;
  totalSkillRuns: number;
  estimatedHoursSaved: number;
  automationCoverage: number;
  adoptionRate: number;
  topSkills: SkillInsight[];
  recentlyUpdatedSkills: Skill[];
  highestRoiSkills: SkillInsight[];
  mostUsedDepartments: DepartmentUsage[];
}
