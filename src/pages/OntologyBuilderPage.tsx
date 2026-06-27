import { useState } from 'react';
import { useWorkflow } from '../context/WorkflowContext';
import { PageHeader } from '../components/ui/PageHeader';
import type { Category, Department } from '../types';

export function OntologyBuilderPage() {
  const { data } = useWorkflow();
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(
    () => new Set(data.departments.map((d) => d.id)),
  );
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    () => new Set(data.departments.flatMap((d) => d.categories.map((c) => c.id))),
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  function toggleDepartment(departmentId: string) {
    setExpandedDepartments((current) => {
      const next = new Set(current);
      if (next.has(departmentId)) {
        next.delete(departmentId);
      } else {
        next.add(departmentId);
      }
      return next;
    });
  }

  function toggleCategory(categoryId: string) {
    setExpandedCategories((current) => {
      const next = new Set(current);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  }

  function getSkillsForTask(department: Department, category: Category, taskName: string) {
    return data.skills.filter(
      (skill) =>
        skill.department === department.name &&
        skill.category === category.name &&
        skill.task === taskName,
    );
  }

  const selectedSkills = selectedTaskId
    ? data.skills.filter((skill) => {
        for (const department of data.departments) {
          for (const category of department.categories) {
            for (const task of category.tasks) {
              if (task.id === selectedTaskId) {
                return (
                  skill.department === department.name &&
                  skill.category === category.name &&
                  skill.task === task.name
                );
              }
            }
          }
        }
        return false;
      })
    : [];

  return (
    <div className="page">
      <PageHeader
        title="Product Operating Ontology"
        description="Canonical workflow model for Fortune 500 product organizations — department → category → task → AI skill."
      />

      <section className="ontology-stats">
        <article className="ontology-stat-card">
          <span>Departments</span>
          <strong>{data.departments.length}</strong>
        </article>
        <article className="ontology-stat-card">
          <span>Categories</span>
          <strong>{data.departments.reduce((n, d) => n + d.categories.length, 0)}</strong>
        </article>
        <article className="ontology-stat-card">
          <span>Mapped tasks</span>
          <strong>
            {data.departments.reduce(
              (n, d) => n + d.categories.reduce((c, cat) => c + cat.tasks.length, 0),
              0,
            )}
          </strong>
        </article>
        <article className="ontology-stat-card">
          <span>AI skills</span>
          <strong>{data.skills.length}</strong>
        </article>
      </section>

      <div className="ontology-layout">
        <section className="card ontology-tree">
          <div className="card__header">
            <h2>Workflow Hierarchy</h2>
            <span className="chip">{data.departments.length} departments</span>
          </div>

          <ul className="tree" role="tree">
            {data.departments.map((department) => (
              <li key={department.id} className="tree__department" role="treeitem" aria-expanded={expandedDepartments.has(department.id)}>
                <button
                  type="button"
                  className="tree__toggle"
                  onClick={() => toggleDepartment(department.id)}
                  aria-label={`${expandedDepartments.has(department.id) ? 'Collapse' : 'Expand'} ${department.name}`}
                >
                  <span className="tree__chevron">{expandedDepartments.has(department.id) ? '▾' : '▸'}</span>
                  <span className="tree__department-icon">◆</span>
                  <strong>{department.name}</strong>
                  <span className="tree__meta">{department.categories.length} categories</span>
                </button>

                {expandedDepartments.has(department.id) && (
                  <ul className="tree__children" role="group">
                    {department.categories.map((category) => (
                      <li key={category.id} className="tree__category" role="treeitem" aria-expanded={expandedCategories.has(category.id)}>
                        <button
                          type="button"
                          className="tree__toggle tree__toggle--nested"
                          onClick={() => toggleCategory(category.id)}
                        >
                          <span className="tree__chevron">{expandedCategories.has(category.id) ? '▾' : '▸'}</span>
                          <span>{category.name}</span>
                          <span className="tree__meta">{category.tasks.length} tasks</span>
                        </button>

                        {expandedCategories.has(category.id) && (
                          <ul className="tree__tasks" role="group">
                            {category.tasks.map((task) => {
                              const linkedSkills = getSkillsForTask(department, category, task.name);
                              return (
                                <li key={task.id}>
                                  <button
                                    type="button"
                                    className={`tree__task${selectedTaskId === task.id ? ' tree__task--selected' : ''}`}
                                    onClick={() => setSelectedTaskId(task.id)}
                                  >
                                    <span>{task.name}</span>
                                    <span className="tree__skill-count">
                                      {linkedSkills.length} skill{linkedSkills.length !== 1 ? 's' : ''}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section className="card ontology-detail">
          <div className="card__header">
            <h2>Task Detail</h2>
          </div>
          {selectedTaskId && selectedSkills.length > 0 ? (
            <div className="ontology-detail__content">
              <p className="ontology-detail__path">
                {selectedSkills[0].department} → {selectedSkills[0].category} → {selectedSkills[0].task}
              </p>
              <h3>Linked Skills</h3>
              <ul className="skill-link-list">
                {selectedSkills.map((skill) => (
                  <li key={skill.id}>
                    <strong>{skill.name}</strong>
                    <span>{skill.businessPurpose}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="empty-state">Select a task to view linked AI skills and mapping details.</p>
          )}
        </section>
      </div>
    </div>
  );
}
