import { isApiUnavailableWarning } from '../../services/workflowDataService';
import type { WorkflowStorageStatus } from '../../types/workflowStorage';

interface DataSourceBannerProps {
  storage: WorkflowStorageStatus | null;
  loadError?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function DataSourceBanner({ storage, loadError, onRetry, isRetrying }: DataSourceBannerProps) {
  if (loadError) {
    return (
      <div className="data-source-banner data-source-banner--error" role="alert">
        <strong>Workflow data unavailable</strong>
        <span>{loadError}</span>
        {onRetry && (
          <button
          type="button"
          className="button button--small"
          onClick={() => {
            if (onRetry) {
              void onRetry();
            }
          }}
          disabled={isRetrying}
        >
            {isRetrying ? 'Retrying...' : 'Retry API connection'}
          </button>
        )}
      </div>
    );
  }

  if (!storage || storage.mode === 's3' || !storage.warning) {
    return null;
  }

  const showRetry = Boolean(onRetry && isApiUnavailableWarning(storage.warning));

  return (
    <div className="data-source-banner data-source-banner--warning" role="status">
      <strong>Local workflow data in use</strong>
      <span>{storage.warning}</span>
      {showRetry && (
        <button
          type="button"
          className="button button--small"
          onClick={() => {
            if (onRetry) {
              void onRetry();
            }
          }}
          disabled={isRetrying}
        >
          {isRetrying ? 'Retrying...' : 'Retry API connection'}
        </button>
      )}
    </div>
  );
}
