import type { AppView, AuthUser, WizardStep } from '../types/portfolio';
import { BrandTerminalIcon, SparkleIcon, UserIcon } from './Icons';

interface NavbarProps {
  view: AppView;
  step: WizardStep;
  user: AuthUser | null;
  onSelectStep: (step: WizardStep) => void;
  onGoDashboard: () => void;
  onStartNew: () => void;
  onOpenAuth: () => void;
}

export function Navbar({
  view,
  step,
  user,
  onSelectStep,
  onGoDashboard,
  onStartNew,
  onOpenAuth,
}: NavbarProps) {
  const isPublished = view === 'wizard' && step === 4;

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0]?.toUpperCase())
        .join('')
    : null;

  return (
    <header className="pg-navbar">
      <div className="pg-navbar-inner">
        <button
          type="button"
          className="pg-brand"
          onClick={() => (view === 'dashboard' ? onStartNew() : onSelectStep(1))}
          title="PortfolioGenie Home"
        >
          <span className="pg-brand-icon">
            {isPublished ? <SparkleIcon size={16} /> : <BrandTerminalIcon size={16} />}
          </span>
          <span className="pg-brand-name">PortfolioGenie</span>
          {view === 'dashboard' ? (
            <span className="pg-badge-setup">DASHBOARD</span>
          ) : isPublished ? (
            <span className="pg-badge-live">
              <span className="pg-dot-green" />
              LIVE
            </span>
          ) : (
            <span className="pg-badge-setup">SETUP</span>
          )}
        </button>

        {view === 'wizard' && !isPublished && (
          <nav className="pg-nav-tabs" aria-label="Setup Steps">
            <button
              type="button"
              className={`pg-nav-tab ${step === 1 ? 'is-active' : ''}`}
              onClick={() => onSelectStep(1)}
            >
              Profile
            </button>
            <button
              type="button"
              className={`pg-nav-tab ${step === 2 ? 'is-active' : ''}`}
              onClick={() => onSelectStep(2)}
            >
              Repositories
            </button>
            <button
              type="button"
              className={`pg-nav-tab ${step === 3 ? 'is-active' : ''}`}
              onClick={() => onSelectStep(3)}
            >
              Templates
            </button>
          </nav>
        )}

        {isPublished && (
          <nav className="pg-nav-breadcrumbs" aria-label="Deployment Breadcrumb">
            <button type="button" className="pg-breadcrumb-btn" onClick={() => onSelectStep(1)}>
              Profile
            </button>
            <span aria-hidden="true">&gt;</span>
            <button type="button" className="pg-breadcrumb-btn" onClick={() => onSelectStep(2)}>
              Repositories
            </button>
            <span aria-hidden="true">&gt;</span>
            <button type="button" className="pg-breadcrumb-btn" onClick={() => onSelectStep(3)}>
              Templates
            </button>
            <span aria-hidden="true">&gt;</span>
            <span className="pg-breadcrumb-pill">Published</span>
          </nav>
        )}

        <div className="pg-nav-actions">
          {view === 'dashboard' ? (
            <button type="button" className="pg-btn-primary" style={{ padding: '8px 14px', fontSize: 13 }} onClick={onStartNew}>
              + New Portfolio
            </button>
          ) : (
            <button type="button" className="pg-exit-link" onClick={onGoDashboard}>
              Exit to Dashboard
            </button>
          )}

          <button
            type="button"
            className="pg-avatar-btn"
            onClick={onOpenAuth}
            title={user ? `Signed in as ${user.name}` : 'Sign in or manage account'}
            aria-label="Account"
          >
            {userInitials || <UserIcon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
