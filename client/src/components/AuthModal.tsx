import { useState, type FormEvent } from 'react';
import { loginUser, registerUser } from '../services/api';
import type { AuthUser } from '../types/portfolio';
import { CloseIcon, UserIcon } from './Icons';

interface AuthModalProps {
  isOpen: boolean;
  user: AuthUser | null;
  backendOnline: boolean | null;
  onClose: () => void;
  onAuthSuccess: (user: AuthUser, token: string) => void;
  onLogout: () => void;
}

export function AuthModal({
  isOpen,
  user,
  backendOnline,
  onClose,
  onAuthSuccess,
  onLogout,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await loginUser(email, password);
        onAuthSuccess(res.user, res.token);
      } else {
        const res = await registerUser({
          name,
          email,
          password,
          githubUsername: githubUsername.trim() || undefined,
        });
        onAuthSuccess(res.user, res.token);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pg-modal-backdrop" onClick={onClose}>
      <div className="pg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pg-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="pg-avatar-btn" style={{ width: 32, height: 32, cursor: 'default' }}>
              <UserIcon size={15} />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
                {user ? 'Developer Account' : mode === 'login' ? 'Sign in to PortfolioGenie' : 'Create Developer Account'}
              </h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                API Status:{' '}
                <strong style={{ color: backendOnline ? '#16a34a' : '#d97706' }}>
                  {backendOnline ? 'Connected (localhost:5000)' : 'Offline / Local Draft Mode'}
                </strong>
              </span>
            </div>
          </div>
          <button type="button" className="pg-modal-close" onClick={onClose} aria-label="Close">
            <CloseIcon size={15} />
          </button>
        </div>

        {user ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="pg-deploy-item" style={{ marginBottom: 0 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{user.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{user.email}</div>
                {user.githubUsername && (
                  <div style={{ fontSize: 12, color: 'var(--brand-indigo)', marginTop: 4 }}>
                    GitHub: @{user.githubUsername}
                  </div>
                )}
              </div>
              <span className="pg-connected-pill">
                <span className="pg-dot-green" />
                Authenticated
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                className="pg-btn-secondary"
                onClick={() => {
                  onLogout();
                  onClose();
                }}
              >
                Sign Out
              </button>
              <button type="button" className="pg-btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                className={`pg-nav-tab ${mode === 'login' ? 'is-active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`pg-nav-tab ${mode === 'register' ? 'is-active' : ''}`}
                style={{ flex: 1 }}
                onClick={() => {
                  setMode('register');
                  setError(null);
                }}
              >
                Register
              </button>
            </div>

            {error && (
              <div className="pg-alert-error" style={{ marginBottom: 14 }}>
                {error}
              </div>
            )}

            {mode === 'register' && (
              <div className="pg-field">
                <div className="pg-field-header">
                  <label className="pg-field-label">Full Name</label>
                </div>
                <input
                  className="pg-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivers"
                  required
                />
              </div>
            )}

            <div className="pg-field">
              <div className="pg-field-header">
                <label className="pg-field-label">Email Address</label>
              </div>
              <input
                type="email"
                className="pg-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                required
              />
            </div>

            <div className="pg-field">
              <div className="pg-field-header">
                <label className="pg-field-label">Password</label>
              </div>
              <input
                type="password"
                className="pg-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                required
              />
            </div>

            {mode === 'register' && (
              <div className="pg-field">
                <div className="pg-field-header">
                  <label className="pg-field-label">GitHub Username</label>
                  <span className="pg-field-hint">optional</span>
                </div>
                <input
                  className="pg-input"
                  value={githubUsername}
                  onChange={(e) => setGithubUsername(e.target.value)}
                  placeholder="alexrivers"
                />
              </div>
            )}

            <button
              type="submit"
              className="pg-btn-primary"
              style={{ width: '100%' }}
              disabled={loading}
            >
              {loading ? 'Processing...' : mode === 'login' ? 'Sign In & Sync' : 'Create Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
