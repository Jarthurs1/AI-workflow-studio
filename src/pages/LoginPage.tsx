import { type FormEvent, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { getDefaultRouteForRole } from '../config/navigation';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectPath =
    typeof location.state === 'object' &&
    location.state &&
    'from' in location.state &&
    typeof location.state.from === 'string'
      ? location.state.from
      : null;

  if (user) {
    const fallback = getDefaultRouteForRole(user.role);
    return <Navigate to={redirectPath ?? fallback} replace />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    const loginError = login(email, password);
    if (loginError) {
      setError(loginError);
      setIsSubmitting(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-card__brand">
          <div className="sidebar__logo">EPOS</div>
          <div>
            <p className="sidebar__title">Enterprise Product</p>
            <p className="sidebar__subtitle">Operating System</p>
          </div>
        </div>

        <h1>Sign in</h1>
        <p className="login-card__copy">Use your assigned account to access skills and platform tools.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              className={`input${error ? ' input--error' : ''}`}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="name@company.com"
              autoComplete="username"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              className={`input${error ? ' input--error' : ''}`}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <p className="login-form__error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="button button--primary button--large" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-card__hint">
          <p>
            <strong>User:</strong> john@test.com
          </p>
          <p>
            <strong>Admin:</strong> admin@test.com
          </p>
          <p>
            <strong>Password:</strong> Password
          </p>
        </div>
      </div>
    </div>
  );
}
