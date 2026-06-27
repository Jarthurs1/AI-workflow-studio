import { NavLink } from 'react-router-dom';
import { getNavItemsForRole } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import type { WorkflowStorageStatus } from '../../types/workflowStorage';

interface SidebarProps {
  storage: WorkflowStorageStatus | null;
  isLoading: boolean;
}

export function Sidebar({ storage, isLoading }: SidebarProps) {
  const { user, logout } = useAuth();
  const visibleNavItems = getNavItemsForRole(user?.role ?? 'user');

  const dataSourceLabel = isLoading
    ? 'Loading data source...'
    : storage?.mode === 's3'
      ? 'Amazon S3'
      : 'Local JSON';

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo">EPOS</div>
        <div>
          <p className="sidebar__title">Enterprise Product</p>
          <p className="sidebar__subtitle">Operating System</p>
        </div>
      </div>

      <nav className="sidebar__nav" aria-label="Main navigation">
        {visibleNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `sidebar__link${isActive ? ' sidebar__link--active' : ''}`}
          >
            <span className="sidebar__link-icon" aria-hidden="true">
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <p className="sidebar__footer-label">Signed in as</p>
        <p className="sidebar__footer-value">{user?.username}</p>
        <p className="sidebar__footer-meta">{user?.role === 'admin' ? 'Administrator' : 'User'}</p>
        <button type="button" className="button button--secondary button--small sidebar__logout" onClick={logout}>
          Sign Out
        </button>
        <p className="sidebar__footer-label">Organization</p>
        <p className="sidebar__footer-value">Global Product & Program</p>
        <p className="sidebar__footer-label">Data Source</p>
        <p className={`sidebar__footer-value${storage?.mode === 'local' ? ' sidebar__footer-value--warning' : ''}`}>
          {dataSourceLabel}
        </p>
      </div>
    </aside>
  );
}
