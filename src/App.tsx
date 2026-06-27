import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAdmin } from './components/auth/RequireAdmin';
import { RequireAuth } from './components/auth/RequireAuth';
import { HomeRedirect } from './components/auth/HomeRedirect';
import { AppLayout } from './components/layout/AppLayout';
import { AuthProvider } from './context/AuthContext';
import { WorkflowProvider } from './context/WorkflowContext';
import { LoginPage } from './pages/LoginPage';
import { OntologyBuilderPage } from './pages/OntologyBuilderPage';
import { RunHistoryPage } from './pages/RunHistoryPage';
import { UserManagementPage } from './pages/UserManagementPage';
import { SkillDetailPage } from './pages/SkillDetailPage';
import { SkillLibraryPage } from './pages/SkillLibraryPage';
import { SkillRunnerPage } from './pages/SkillRunnerPage';
import './styles.css';

export default function App() {
  return (
    <AuthProvider>
      <WorkflowProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
              <Route element={<AppLayout />}>
                <Route index element={<HomeRedirect />} />
                <Route path="skills" element={<SkillLibraryPage />} />
                <Route path="skills/:skillId" element={<SkillDetailPage />} />
                <Route path="runner" element={<SkillRunnerPage />} />
                <Route element={<RequireAdmin />}>
                  <Route path="ontology" element={<OntologyBuilderPage />} />
                  <Route path="history" element={<RunHistoryPage />} />
                  <Route path="users" element={<UserManagementPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </WorkflowProvider>
    </AuthProvider>
  );
}
