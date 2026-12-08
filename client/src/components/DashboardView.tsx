import { useState } from 'react';
import type { AuthUser, PublishedPortfolio } from '../types/portfolio';
import {
  CheckIcon,
  CopyIcon,
  EditIcon,
  ExternalLinkIcon,
  GlobeIcon,
  PaletteIcon,
  RepoCodeIcon,
} from './Icons';

interface DashboardViewProps {
  user: AuthUser | null;
  portfolios: PublishedPortfolio[];
  backendOnline: boolean | null;
  onCreateNew: () => void;
  onOpenLive: (portfolio: PublishedPortfolio) => void;
  onEditPortfolio: (portfolio: PublishedPortfolio) => void;
  onOpenExport: (portfolio: PublishedPortfolio) => void;
}

export function DashboardView({
  user,
  portfolios,
  backendOnline,
  onCreateNew,
  onOpenLive,
  onEditPortfolio,
  onOpenExport,
}: DashboardViewProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = async (item: PublishedPortfolio) => {
    const url = `${window.location.origin}/?portfolio=${encodeURIComponent(item.slug)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 24,
        }}
      >
        <div>
          <span className="pg-badge-setup">WORKSPACE DASHBOARD</span>
          <h1 className="pg-page-title" style={{ marginTop: 8, marginBottom: 6 }}>
            {user ? `Welcome back, ${user.name}` : 'Your Developer Portfolios'}
          </h1>
          <p className="pg-page-subtitle" style={{ margin: 0 }}>
            Manage live deployments, tweak themes, or export static HTML bundles.
          </p>
        </div>

        <button type="button" className="pg-btn-primary" onClick={onCreateNew}>
          + Create New Portfolio
        </button>
      </div>

      {/* Quick Stats */}
      <div className="pg-dash-grid">
        <div className="pg-dash-stat">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            DEPLOYED PORTFOLIOS
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>{portfolios.length}</div>
        </div>
        <div className="pg-dash-stat">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            PINNED REPOSITORIES
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
            {portfolios.reduce((acc, item) => acc + item.projects.length, 0)}
          </div>
        </div>
        <div className="pg-dash-stat">
          <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
            BACKEND API STATUS
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
            <span
              className="pg-dot-green"
              style={{ background: backendOnline ? '#22c55e' : '#f59e0b' }}
            />
            <span style={{ fontWeight: 700, fontSize: 15 }}>
              {backendOnline ? 'Express API Connected' : 'Local Browser Storage'}
            </span>
          </div>
        </div>
      </div>

      {portfolios.length === 0 ? (
        <div className="pg-center-card" style={{ maxWidth: '100%', textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 20 }}>No published portfolios yet</h2>
          <p style={{ margin: '0 0 18px', color: 'var(--text-muted)', fontSize: 14 }}>
            Launch the 4-step studio to generate and deploy your first developer portfolio.
          </p>
          <button type="button" className="pg-btn-primary" onClick={onCreateNew}>
            Start 4-Step Setup
          </button>
        </div>
      ) : (
        <div className="pg-portfolio-list">
          {portfolios.map((item) => (
            <article key={item.id} className="pg-portfolio-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div className="pg-deploy-icon is-indigo">
                    <GlobeIcon size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{item.profile.fullName}</div>
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--brand-primary)' }}>
                      {item.liveUrl}
                    </div>
                  </div>
                </div>
                <span className="pg-badge-live">
                  <span className="pg-dot-green" />
                  LIVE
                </span>
              </div>

              <p style={{ margin: 0, fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {item.profile.headline}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: 'var(--text-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <PaletteIcon size={13} />
                  {item.template === 'minimalist-dark' ? 'Minimalist Dark' : 'Modern Creative'}
                </span>
                <span>•</span>
                <span>{item.projects.length} projects</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                <button
                  type="button"
                  className="pg-btn-primary"
                  style={{ padding: '8px 12px', fontSize: 12.5, boxShadow: 'none' }}
                  onClick={() => onOpenLive(item)}
                >
                  <span>Visit Live</span>
                  <ExternalLinkIcon size={12} />
                </button>
                <button
                  type="button"
                  className="pg-btn-secondary"
                  style={{ padding: '8px 12px', fontSize: 12.5 }}
                  onClick={() => onEditPortfolio(item)}
                >
                  <EditIcon size={12} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className="pg-btn-soft"
                  style={{ padding: '8px 12px', fontSize: 12.5 }}
                  onClick={() => onOpenExport(item)}
                >
                  <RepoCodeIcon size={13} />
                  <span>HTML</span>
                </button>
                <button
                  type="button"
                  className="pg-btn-soft"
                  style={{ padding: '8px 12px', fontSize: 12.5 }}
                  onClick={() => void handleCopyLink(item)}
                >
                  {copiedId === item.id ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
                  <span>{copiedId === item.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
