import type { WorkflowData } from './index';

export type WorkflowDataMode = 's3' | 'local';

export interface WorkflowStorageStatus {
  mode: WorkflowDataMode;
  available: boolean;
  warning: string;
  detail: string;
  bucket?: string;
  key?: string;
  region?: string;
}

export interface WorkflowDataResult {
  data: Pick<WorkflowData, 'departments' | 'skills' | 'skillRuns'>;
  storage: WorkflowStorageStatus;
}
