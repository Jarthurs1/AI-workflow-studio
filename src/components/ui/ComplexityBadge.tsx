import type { SkillComplexity } from '../../types';

const complexityLabels: Record<SkillComplexity, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

interface ComplexityBadgeProps {
  complexity: SkillComplexity;
}

export function ComplexityBadge({ complexity }: ComplexityBadgeProps) {
  return <span className={`complexity-badge complexity-badge--${complexity}`}>{complexityLabels[complexity]}</span>;
}
