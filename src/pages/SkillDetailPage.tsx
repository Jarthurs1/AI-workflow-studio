import { Link, useParams } from 'react-router-dom';
import { ComplexityBadge } from '../components/ui/ComplexityBadge';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useWorkflow } from '../context/WorkflowContext';
import { canAccessSkill } from '../services/skillAccessService';
import { formatMinutesAsTime, formatRelativeDate, getSkillById } from '../services/workflowStats';

export function SkillDetailPage() {
  const { user } = useAuth();
  const { skillId } = useParams<{ skillId: string }>();
  const { data } = useWorkflow();
  const skill = skillId ? getSkillById(data.skills, skillId) : undefined;

  if (!skill || !canAccessSkill(skill, user?.role ?? 'user')) {
    return (
      <div className="page">
        <PageHeader title="Skill Not Found" description="The requested enterprise skill could not be located." />
        <Link to="/skills" className="text-link">
          ← Back to Skill Library
        </Link>
      </div>
    );
  }

  return (
    <div className="page">
      <PageHeader
        title={skill.name}
        description={skill.description}
        actions={
          <div className="header-actions">
            <ComplexityBadge complexity={skill.complexity} />
            <StatusBadge status={skill.status} />
            <Link to={`/runner?skill=${skill.id}`} className="button button--primary">
              Run Skill
            </Link>
          </div>
        }
      />

      <p className="ontology-detail__path">
        {skill.department} → {skill.category} → {skill.task}
      </p>

      <div className="detail-grid">
        <section className="card">
          <h2>Business Purpose</h2>
          <p className="detail-text">{skill.businessPurpose}</p>

          <h3>Required Inputs</h3>
          <ul className="tag-list">
            {skill.inputs.map((input) => (
              <li key={input}>{input}</li>
            ))}
          </ul>

          <h3>Expected Outputs</h3>
          <p className="detail-text">{skill.expectedOutputs}</p>

          <h3>Tags</h3>
          <ul className="tag-list tag-list--muted">
            {skill.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>AI Instructions</h2>
          <pre className="prompt-block">{skill.prompt}</pre>

          <dl className="meta-list">
            <div>
              <dt>Owner</dt>
              <dd>{skill.owner}</dd>
            </div>
            <div>
              <dt>Version</dt>
              <dd>v{skill.version}</dd>
            </div>
            <div>
              <dt>Est. Time Saved</dt>
              <dd>{formatMinutesAsTime(skill.estimatedTimeSavedMinutes)}</dd>
            </div>
            <div>
              <dt>Complexity</dt>
              <dd>
                <ComplexityBadge complexity={skill.complexity} />
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <StatusBadge status={skill.status} />
              </dd>
            </div>
            <div>
              <dt>Last Updated</dt>
              <dd>{formatRelativeDate(skill.updatedAt)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <Link to="/skills" className="text-link">
        ← Back to Skill Library
      </Link>
    </div>
  );
}
