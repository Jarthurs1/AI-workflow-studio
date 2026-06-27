import type { RunSkillResponse, RunSkillSection } from '../../types';
import { shouldRenderAsNumberedList, splitSectionIntoItems } from '../../utils/formatOutputContent';

interface SkillOutputPanelProps {
  response: RunSkillResponse | null;
  isLoading: boolean;
  error: string;
}

export function SkillOutputPanel({ response, isLoading, error }: SkillOutputPanelProps) {
  if (isLoading) {
    return (
      <div className="output-panel output-panel--loading" aria-live="polite" aria-busy="true">
        <div className="output-panel__spinner" aria-hidden="true" />
        <p className="output-panel__loading-title">Running skill with OpenAI</p>
        <p className="output-panel__loading-copy">
          Building your structured output from the skill purpose, instructions, and inputs.
        </p>
        <div className="output-skeleton">
          <div className="output-skeleton__line output-skeleton__line--wide" />
          <div className="output-skeleton__line" />
          <div className="output-skeleton__line" />
          <div className="output-skeleton__line output-skeleton__line--short" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="output-panel output-panel--error" role="alert">
        <p className="output-panel__error-title">Skill run failed</p>
        <p className="output-panel__error-copy">{error}</p>
      </div>
    );
  }

  if (!response) {
    return (
      <p className="empty-state">
        Run a skill to generate AI output. Results are saved locally to run history after a successful run.
      </p>
    );
  }

  return (
    <div className="output-panel">
      <article className="output-section output-section--summary">
        <h3>Executive Summary</h3>
        <p>{response.summary}</p>
      </article>

      {response.sections.map((section: RunSkillSection) => (
        <article key={section.title} className="output-section">
          <h3>{section.title}</h3>
          <SectionContent title={section.title} content={section.content} />
        </article>
      ))}
    </div>
  );
}

function SectionContent({ title, content }: { title: string; content: string }) {
  const items = splitSectionIntoItems(content);
  const useNumberedList = items && shouldRenderAsNumberedList(title, content);

  if (useNumberedList && items) {
    return (
      <ol className="output-list">
        {items.map((item, index) => (
          <li key={`${index}-${item.slice(0, 24)}`}>{item}</li>
        ))}
      </ol>
    );
  }

  return <p>{content}</p>;
}
