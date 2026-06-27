import { Link } from 'react-router-dom';
import { useWorkflow } from '../context/WorkflowContext';
import { MetricCard } from '../components/ui/MetricCard';
import { PageHeader } from '../components/ui/PageHeader';
import {
  computeDashboardMetrics,
  formatMinutesAsTime,
  formatPercent,
  formatRelativeDate,
  getRecentSkillRuns,
} from '../services/workflowStats';

export function DashboardPage() {
  const { data } = useWorkflow();
  const metrics = computeDashboardMetrics(data);
  const recentRuns = getRecentSkillRuns(data.skillRuns, 6);

  return (
    <div className="page">
      <PageHeader
        title="Product Operating Dashboard"
        description="Enterprise command center for product strategy, delivery, program governance, and portfolio outcomes."
      />

      <section className="operating-hero" aria-label="Operating context">
        <div>
          <p className="operating-hero__eyebrow">Enterprise Product Operating System</p>
          <h2 className="operating-hero__title">Global Product & Program Portfolio</h2>
          <p className="operating-hero__copy">
            Standardized workflows for PM, TPM, PMO, and Product Operations — from discovery through
            executive reporting.
          </p>
        </div>
        <dl className="operating-hero__stats">
          <div>
            <dt>Published skills</dt>
            <dd>{data.skills.filter((s) => s.status === 'published').length}</dd>
          </div>
          <div>
            <dt>Workflow coverage</dt>
            <dd>{formatPercent(metrics.automationCoverage)}</dd>
          </div>
          <div>
            <dt>Functions</dt>
            <dd>PM · TPM · PMO</dd>
          </div>
        </dl>
      </section>

      <section className="metric-grid metric-grid--dense" aria-label="Operating metrics">
        <MetricCard label="Departments" value={metrics.totalDepartments} hint="Product OS domains" accent="gold" />
        <MetricCard label="Categories" value={metrics.totalCategories} hint="Workflow groupings" accent="blue" />
        <MetricCard label="Mapped Workflows" value={metrics.totalMappedWorkflows} hint="Ontology tasks" accent="purple" />
        <MetricCard label="AI Skills" value={metrics.totalSkills} hint="Published playbooks" accent="green" />
        <MetricCard label="Monthly Runs" value={metrics.monthlySkillRuns} hint="Last 30 days" accent="blue" />
        <MetricCard label="Hours Saved" value={metrics.estimatedHoursSaved} hint="Estimated ROI" accent="gold" />
        <MetricCard
          label="Automation Coverage"
          value={formatPercent(metrics.automationCoverage)}
          hint="Tasks with AI skills"
          accent="purple"
        />
        <MetricCard
          label="Adoption Rate"
          value={formatPercent(metrics.adoptionRate)}
          hint="Published skills used"
          accent="green"
        />
      </section>

      <div className="dashboard-panels dashboard-panels--triple">
        <section className="card">
          <div className="card__header">
            <h2>Top Skills</h2>
            <Link to="/skills" className="text-link">
              Skill library
            </Link>
          </div>
          <ul className="insight-list">
            {metrics.topSkills.map((item) => (
              <li key={item.skillId}>
                <div>
                  <Link to={`/skills/${item.skillId}`} className="table-link">
                    {item.skillName}
                  </Link>
                  <span>{item.department}</span>
                </div>
                <span className="insight-badge">{item.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card__header">
            <h2>Highest ROI Skills</h2>
          </div>
          <ul className="insight-list">
            {metrics.highestRoiSkills.map((item) => (
              <li key={item.skillId}>
                <div>
                  <strong>{item.skillName}</strong>
                  <span>{item.department}</span>
                </div>
                <span className="insight-badge insight-badge--roi">{item.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card__header">
            <h2>Recently Updated Skills</h2>
          </div>
          <ul className="insight-list">
            {metrics.recentlyUpdatedSkills.map((skill) => (
              <li key={skill.id}>
                <div>
                  <Link to={`/skills/${skill.id}`} className="table-link">
                    {skill.name}
                  </Link>
                  <span>
                    {skill.owner} · v{skill.version}
                  </span>
                </div>
                <span className="insight-badge">{formatRelativeDate(skill.updatedAt)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="dashboard-panels">
        <section className="card">
          <div className="card__header">
            <h2>Recent Skill Runs</h2>
            <Link to="/history" className="text-link">
              View all
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Skill</th>
                  <th>Department</th>
                  <th>Leader</th>
                  <th>Time Saved</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.map((run) => (
                  <tr key={run.id}>
                    <td>
                      <strong>{run.skillName}</strong>
                      <span className="table-subtext">{run.outputSummary}</span>
                    </td>
                    <td>{run.department}</td>
                    <td>{run.user}</td>
                    <td>{formatMinutesAsTime(run.estimatedTimeSavedMinutes)}</td>
                    <td>{formatRelativeDate(run.ranAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <div className="card__header">
            <h2>Most Used Departments</h2>
          </div>
          <ul className="coverage-list">
            {metrics.mostUsedDepartments.map((item) => (
              <li key={item.department} className="coverage-item">
                <div>
                  <strong>{item.department}</strong>
                  <span>
                    {item.runCount} runs · {item.skillCount} skills
                  </span>
                </div>
                <span className="coverage-badge">{item.runCount}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
