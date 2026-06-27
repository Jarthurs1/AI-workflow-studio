import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SkillOutputPanel } from '../components/runner/SkillOutputPanel';
import { PageHeader } from '../components/ui/PageHeader';
import { useWorkflow } from '../context/WorkflowContext';
import { useAuth } from '../context/AuthContext';
import { RunSkillApiError, buildRunSkillRequest, runSkillResponseToOutput, runSkillViaApi } from '../services/runSkillApi';
import { canAccessSkill, getAccessibleSkills } from '../services/skillAccessService';
import { downloadSkillOutputPdf } from '../services/skillOutputExportService';
import { validateSkillInputs } from '../services/mockSkillRunner';
import type { RunSkillResponse } from '../types';

export function SkillRunnerPage() {
  const { user } = useAuth();
  const { data, saveCompletedRun } = useWorkflow();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isRunning, setIsRunning] = useState(false);
  const [runError, setRunError] = useState('');
  const [lastResponse, setLastResponse] = useState<RunSkillResponse | null>(null);
  const [lastRunId, setLastRunId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const accessibleSkills = useMemo(
    () => getAccessibleSkills(data.skills, user?.role ?? 'user'),
    [data.skills, user?.role],
  );

  const selectedSkill = useMemo(
    () => accessibleSkills.find((skill) => skill.id === selectedSkillId),
    [accessibleSkills, selectedSkillId],
  );

  useEffect(() => {
    const skillFromUrl = searchParams.get('skill');

    if (skillFromUrl) {
      const urlSkill = data.skills.find((skill) => skill.id === skillFromUrl);
      if (canAccessSkill(urlSkill, user?.role ?? 'user')) {
        setSelectedSkillId(skillFromUrl);
        return;
      }
    }

    setSelectedSkillId((current) => {
      if (current && accessibleSkills.some((skill) => skill.id === current)) {
        return current;
      }

      return accessibleSkills[0]?.id ?? '';
    });
  }, [accessibleSkills, data.skills, searchParams, user?.role]);

  function handleSkillChange(skillId: string) {
    setSelectedSkillId(skillId);
    setSearchParams({ skill: skillId }, { replace: true });
  }

  useEffect(() => {
    if (!selectedSkill) {
      return;
    }
    const initialInputs = Object.fromEntries(selectedSkill.inputs.map((input) => [input, '']));
    setInputs(initialInputs);
    setErrors({});
    setRunError('');
    setLastResponse(null);
    setLastRunId(null);
  }, [selectedSkill]);

  function updateInput(name: string, value: string) {
    setInputs((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleRunSkill() {
    if (!selectedSkill) {
      return;
    }

    const validationErrors = validateSkillInputs(selectedSkill, inputs);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsRunning(true);
    setRunError('');
    setLastResponse(null);
    setLastRunId(null);

    try {
      const request = buildRunSkillRequest(selectedSkill, inputs);
      const response = await runSkillViaApi(request);
      const output = runSkillResponseToOutput(response);
      const savedRun = saveCompletedRun(selectedSkill, inputs, response, output);

      setLastResponse(response);
      setLastRunId(savedRun.id);
    } catch (error) {
      if (error instanceof RunSkillApiError) {
        setRunError(error.message);
      } else if (error instanceof TypeError) {
        setRunError('Unable to reach the workflow API. Start the backend with npm run dev:api.');
      } else {
        setRunError(error instanceof Error ? error.message : 'An unexpected error occurred while running the skill.');
      }
    } finally {
      setIsRunning(false);
    }
  }

  function handleExportPdf() {
    if (!selectedSkill || !lastResponse) {
      return;
    }

    setIsExporting(true);
    try {
      downloadSkillOutputPdf(lastResponse.skillName, lastResponse, {
        department: selectedSkill.department,
      });
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="page">
      <PageHeader
        title="Skill Runner"
        description="Execute enterprise product operating skills with OpenAI-backed structured outputs."
      />

      <div className="runner-layout">
        <section className="card">
          <h2>Configure Run</h2>

          <label className="field">
            <span>Select Skill</span>
            <select
              className="select"
              value={selectedSkillId}
              onChange={(event) => handleSkillChange(event.target.value)}
              disabled={isRunning}
            >
              {accessibleSkills.map((skill) => (
                <option key={skill.id} value={skill.id}>
                  {skill.name} ({skill.department})
                </option>
              ))}
            </select>
          </label>

          {selectedSkill && (
            <>
              <p className="runner-purpose">{selectedSkill.purpose}</p>

              <div className="input-grid">
                {selectedSkill.inputs.map((inputName) => (
                  <label key={inputName} className="field">
                    <span>{inputName}</span>
                    {inputName.length > 30 || inputName.toLowerCase().includes('notes') ? (
                      <textarea
                        className={`textarea${errors[inputName] ? ' input--error' : ''}`}
                        rows={3}
                        value={inputs[inputName] ?? ''}
                        onChange={(event) => updateInput(inputName, event.target.value)}
                        placeholder={`Enter ${inputName.toLowerCase()}...`}
                        disabled={isRunning}
                      />
                    ) : (
                      <input
                        type="text"
                        className={`input${errors[inputName] ? ' input--error' : ''}`}
                        value={inputs[inputName] ?? ''}
                        onChange={(event) => updateInput(inputName, event.target.value)}
                        placeholder={`Enter ${inputName.toLowerCase()}...`}
                        disabled={isRunning}
                      />
                    )}
                    {errors[inputName] && <span className="field-error">{errors[inputName]}</span>}
                  </label>
                ))}
              </div>

              <button
                type="button"
                className="button button--primary button--large"
                onClick={() => void handleRunSkill()}
                disabled={isRunning}
              >
                {isRunning ? 'Running Skill...' : 'Run Skill'}
              </button>
            </>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <h2>AI Output</h2>
            <div className="header-actions">
              {lastResponse && !isRunning && !runError && (
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={handleExportPdf}
                  disabled={isExporting}
                >
                  {isExporting ? 'Exporting...' : 'Export PDF'}
                </button>
              )}
              {lastRunId && !isRunning && !runError && user?.role === 'admin' && (
                <span className="chip chip--success">Saved to run history</span>
              )}
            </div>
          </div>

          <SkillOutputPanel response={lastResponse} isLoading={isRunning} error={runError} />

          {lastRunId && !isRunning && !runError && user?.role === 'admin' && (
            <Link to="/history" className="text-link output-history-link">
              View in Run History →
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
