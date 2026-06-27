import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWorkflow } from '../context/WorkflowContext';
import { PageHeader } from '../components/ui/PageHeader';
import { formatMinutesAsTime } from '../services/workflowStats';

export function RunHistoryPage() {
  const { data } = useWorkflow();
  const [departmentFilter, setDepartmentFilter] = useState('all');

  const departments = useMemo(
    () => ['all', ...new Set(data.skillRuns.map((run) => run.department))],
    [data.skillRuns],
  );

  const filteredRuns = useMemo(() => {
    return [...data.skillRuns]
      .filter((run) => departmentFilter === 'all' || run.department === departmentFilter)
      .sort((a, b) => new Date(b.ranAt).getTime() - new Date(a.ranAt).getTime());
  }, [data.skillRuns, departmentFilter]);

  const totalMinutesSaved = filteredRuns.reduce((sum, run) => sum + run.estimatedTimeSavedMinutes, 0);

  return (
    <div className="page">
      <PageHeader
        title="Run History"
        description="Audit trail of product operating skill executions across PM, TPM, PMO, and product ops teams."
        actions={
          <div className="header-stat">
            <span>Filtered time saved</span>
            <strong>{formatMinutesAsTime(totalMinutesSaved)}</strong>
          </div>
        }
      />

      <section className="card">
        <div className="filters-bar">
          <select
            className="select"
            value={departmentFilter}
            onChange={(event) => setDepartmentFilter(event.target.value)}
            aria-label="Filter by department"
          >
            {departments.map((department) => (
              <option key={department} value={department}>
                {department === 'all' ? 'All Departments' : department}
              </option>
            ))}
          </select>
          <span className="chip">{filteredRuns.length} runs</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                  <th>Leader</th>
                <th>Skill</th>
                <th>Department</th>
                <th>Output Summary</th>
                <th>Time Saved</th>
              </tr>
            </thead>
            <tbody>
              {filteredRuns.map((run) => (
                <tr key={run.id}>
                  <td>
                    <time dateTime={run.ranAt}>
                      {new Date(run.ranAt).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </time>
                  </td>
                  <td>{run.user}</td>
                  <td>
                    <Link to={`/skills/${run.skillId}`} className="table-link">
                      {run.skillName}
                    </Link>
                  </td>
                  <td>{run.department}</td>
                  <td className="summary-cell">{run.outputSummary}</td>
                  <td>{formatMinutesAsTime(run.estimatedTimeSavedMinutes)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredRuns.length === 0 && (
            <p className="empty-state">
              No runs yet. <Link to="/runner">Run your first skill</Link> to populate history.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
