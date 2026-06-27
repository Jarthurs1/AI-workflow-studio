import type { WorkflowData } from '../types';
import workflowSeedData from '../../data/workflow-data.json';

export const workflowData = workflowSeedData as WorkflowData;

export function countMappedWorkflows(departments: WorkflowData['departments']): number {
  return departments.reduce(
    (total, department) =>
      total +
      department.categories.reduce((categoryTotal, category) => categoryTotal + category.tasks.length, 0),
    0,
  );
}

export function countCategories(departments: WorkflowData['departments']): number {
  return departments.reduce((total, department) => total + department.categories.length, 0);
}
