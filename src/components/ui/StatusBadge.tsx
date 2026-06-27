import type { SkillStatus } from '../../types';

const statusLabels: Record<SkillStatus, string> = {
  draft: 'Draft',
  review: 'In Review',
  published: 'Published',
  deprecated: 'Deprecated',
};

interface StatusBadgeProps {
  status: SkillStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return <span className={`status-badge status-badge--${status}`}>{statusLabels[status]}</span>;
}
