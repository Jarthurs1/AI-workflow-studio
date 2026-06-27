import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ComplexityBadge } from '../components/ui/ComplexityBadge';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useWorkflow } from '../context/WorkflowContext';
import { getAccessibleSkills } from '../services/skillAccessService';
import { formatMinutesAsTime } from '../services/workflowStats';
import type { SkillComplexity, SkillStatus } from '../types';

const allStatuses: SkillStatus[] = ['published', 'review', 'draft', 'deprecated'];
const allComplexities: SkillComplexity[] = ['low', 'medium', 'high'];

export function SkillLibraryPage() {
  const { user } = useAuth();
  const { data } = useWorkflow();
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<SkillStatus | 'all'>('all');
  const [complexityFilter, setComplexityFilter] = useState<SkillComplexity | 'all'>('all');
  const isAdmin = user?.role === 'admin';

  const accessibleSkills = useMemo(
    () => getAccessibleSkills(data.skills, user?.role ?? 'user'),
    [data.skills, user?.role],
  );

  const departments = useMemo(
    () => ['all', ...new Set(accessibleSkills.map((skill) => skill.department))],
    [accessibleSkills],
  );

  const filteredSkills = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accessibleSkills.filter((skill) => {
      const matchesSearch =
        !query ||
        skill.name.toLowerCase().includes(query) ||
        skill.description.toLowerCase().includes(query) ||
        skill.task.toLowerCase().includes(query) ||
        skill.owner.toLowerCase().includes(query) ||
        skill.tags.some((tag) => tag.toLowerCase().includes(query));
      const matchesDepartment = departmentFilter === 'all' || skill.department === departmentFilter;
      const matchesStatus = statusFilter === 'all' || skill.status === statusFilter;
      const matchesComplexity = complexityFilter === 'all' || skill.complexity === complexityFilter;
      return matchesSearch && matchesDepartment && matchesStatus && matchesComplexity;
    });
  }, [accessibleSkills, search, departmentFilter, statusFilter, complexityFilter]);

  return (
    <div className="page">
      <PageHeader
        title="Enterprise Skill Library"
        description="Reusable AI playbooks for product management, TPM, PMO, and product operations teams."
        actions={
          <Link to="/runner" className="button button--primary">
            Run a Skill
          </Link>
        }
      />

      <section className="card">
        <div className="filters-bar">
          <input
            type="search"
            className="input input--search"
            placeholder="Search skills, tags, owners, or workflows..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search skills"
          />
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
          <select
            className="select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as SkillStatus | 'all')}
            aria-label="Filter by status"
            disabled={!isAdmin}
          >
            <option value="all">{isAdmin ? 'All Statuses' : 'Published'}</option>
            {isAdmin &&
              allStatuses.map((status) => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
          </select>
          <select
            className="select"
            value={complexityFilter}
            onChange={(event) => setComplexityFilter(event.target.value as SkillComplexity | 'all')}
            aria-label="Filter by complexity"
          >
            <option value="all">All Complexity</option>
            {allComplexities.map((complexity) => (
              <option key={complexity} value={complexity}>
                {complexity.charAt(0).toUpperCase() + complexity.slice(1)}
              </option>
            ))}
          </select>
          <span className="chip">{filteredSkills.length} skills</span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Skill</th>
                <th>Department</th>
                <th>Category</th>
                <th>Task</th>
                <th>Owner</th>
                <th>Complexity</th>
                <th>Time Saved</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredSkills.map((skill) => (
                <tr key={skill.id}>
                  <td>
                    <Link to={`/skills/${skill.id}`} className="table-link">
                      {skill.name}
                    </Link>
                    <span className="table-subtext">{skill.description}</span>
                  </td>
                  <td>{skill.department}</td>
                  <td>{skill.category}</td>
                  <td>{skill.task}</td>
                  <td>{skill.owner}</td>
                  <td>
                    <ComplexityBadge complexity={skill.complexity} />
                  </td>
                  <td>{formatMinutesAsTime(skill.estimatedTimeSavedMinutes)}</td>
                  <td>
                    <StatusBadge status={skill.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredSkills.length === 0 && (
            <p className="empty-state">No skills match your current filters.</p>
          )}
        </div>
      </section>
    </div>
  );
}
