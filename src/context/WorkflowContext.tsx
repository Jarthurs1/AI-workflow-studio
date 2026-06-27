import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadSkillRuns } from '../services/skillRunService';
import { loadWorkflowDataFromApi } from '../services/workflowDataService';
import { appendSkillRun, createSkillRun } from '../services/skillRunService';
import type { RunSkillResponse, Skill, SkillRun, WorkflowData } from '../types';
import type { WorkflowStorageStatus } from '../types/workflowStorage';

interface WorkflowContextValue {
  data: WorkflowData;
  skillRuns: SkillRun[];
  storage: WorkflowStorageStatus | null;
  isLoading: boolean;
  loadError: string;
  reloadWorkflowData: () => Promise<void>;
  saveCompletedRun: (
    skill: Skill,
    inputs: Record<string, string>,
    response: RunSkillResponse,
    output: Record<string, string>,
  ) => SkillRun;
}

const WorkflowContext = createContext<WorkflowContextValue | null>(null);

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [departments, setDepartments] = useState<WorkflowData['departments']>([]);
  const [skills, setSkills] = useState<WorkflowData['skills']>([]);
  const [skillRuns, setSkillRuns] = useState<SkillRun[]>([]);
  const [storage, setStorage] = useState<WorkflowStorageStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');

    try {
      const result = await loadWorkflowDataFromApi();
      setDepartments(result.data.departments);
      setSkills(result.data.skills);
      setSkillRuns(loadSkillRuns(result.data.skillRuns));
      setStorage(result.storage);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Unable to load workflow data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const data = useMemo<WorkflowData>(
    () => ({
      departments,
      skills,
      skillRuns,
    }),
    [departments, skills, skillRuns],
  );

  function saveCompletedRun(
    skill: Skill,
    inputs: Record<string, string>,
    response: RunSkillResponse,
    output: Record<string, string>,
  ): SkillRun {
    const newRun = createSkillRun(skill, inputs, output);
    newRun.outputSummary = response.summary;
    setSkillRuns((current) => appendSkillRun(current, newRun));
    return newRun;
  }

  const value = useMemo(
    () => ({
      data,
      skillRuns,
      storage,
      isLoading,
      loadError,
      reloadWorkflowData: loadData,
      saveCompletedRun,
    }),
    [data, skillRuns, storage, isLoading, loadError, loadData],
  );

  return <WorkflowContext.Provider value={value}>{children}</WorkflowContext.Provider>;
}

export function useWorkflow(): WorkflowContextValue {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflow must be used within WorkflowProvider');
  }
  return context;
}
