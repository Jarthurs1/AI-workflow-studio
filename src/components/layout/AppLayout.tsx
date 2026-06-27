import { Outlet } from 'react-router-dom';
import { useWorkflow } from '../../context/WorkflowContext';
import { DataSourceBanner } from './DataSourceBanner';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const { storage, isLoading, loadError, reloadWorkflowData } = useWorkflow();

  return (
    <div className="app-layout">
      <Sidebar storage={storage} isLoading={isLoading} />
      <main className="app-main">
        <DataSourceBanner
          storage={storage}
          loadError={loadError}
          onRetry={reloadWorkflowData}
          isRetrying={isLoading}
        />
        {isLoading ? (
          <div className="app-loading" aria-live="polite" aria-busy="true">
            <div className="output-panel__spinner" aria-hidden="true" />
            <p>Loading workflow data...</p>
          </div>
        ) : loadError ? (
          <div className="app-loading app-loading--error" role="alert">
            <p>{loadError}</p>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
}
