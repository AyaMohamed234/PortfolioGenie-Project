import { useState } from 'react';
import type {
  PreviewViewport,
  ProfileFormState,
  RepoItem,
  TemplateId,
} from '../types/portfolio';
import {
  ArrowLeftIcon,
  CheckIcon,
  LockIcon,
  MonitorIcon,
  PaletteIcon,
  SmartphoneIcon,
  TabletIcon,
} from './Icons';
import { PortfolioRenderer } from './PortfolioRenderer';

interface Step3TemplatesProps {
  profile: ProfileFormState;
  selectedProjects: RepoItem[];
  template: TemplateId;
  publishing: boolean;
  publishError: string | null;
  onSelectTemplate: (template: TemplateId) => void;
  onBack: () => void;
  onPublish: () => void;
}

const TEMPLATES: {
  id: TemplateId;
  name: string;
  description: string;
  codeLabel: string;
}[] = [
  {
    id: 'minimalist-dark',
    name: 'Minimalist Dark',
    description: 'Terminal depth, code-first contrast & high density',
    codeLabel: 'DARK_ENGINE',
  },
  {
    id: 'modern-creative',
    name: 'Modern Creative',
    description: 'Editorial serif accents & expansive whitespace',
    codeLabel: 'STUDIO.SYS',
  },
];

export function Step3Templates({
  profile,
  selectedProjects,
  template,
  publishing,
  publishError,
  onSelectTemplate,
  onBack,
  onPublish,
}: Step3TemplatesProps) {
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');

  const previewDomain = `https://${(profile.githubUsername || profile.fullName || 'alexrivers')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')}.dev`;

  return (
    <div>
      {/* Banner Header */}
      <div className="pg-step3-banner">
        <div className="pg-step3-kicker">
          <span className="pg-step3-mini-bars" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </span>
          <span>STEP 3 OF 3: CHOOSE TEMPLATE &amp; PREVIEW</span>
        </div>
        <h1 className="pg-page-title" style={{ fontSize: 30, marginBottom: 8 }}>
          Choose your template &amp; preview
        </h1>
        <p className="pg-page-subtitle" style={{ margin: 0, maxWidth: 540 }}>
          Pick a high-precision theme tuned for engineering leaders. Live rendering, synchronized
          responsive modes, and automated CDN routing primed below.
        </p>
      </div>

      {publishError && (
        <div className="pg-alert-error" style={{ marginBottom: 16 }}>
          {publishError}
        </div>
      )}

      <div className="pg-step3-layout">
        {/* Left Sidebar */}
        <aside className="pg-template-sidebar">
          <div className="pg-sidebar-card">
            <div className="pg-sidebar-header">
              <span className="pg-sidebar-title">
                <PaletteIcon size={16} style={{ color: 'var(--brand-indigo)' }} />
                Available Templates
              </span>
              <span className="pg-designs-pill">2 Designs</span>
            </div>

            {TEMPLATES.map((item) => {
              const isActive = template === item.id;
              const isDarkThumb = item.id === 'minimalist-dark';
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`pg-template-option ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectTemplate(item.id)}
                >
                  <div className={`pg-thumb-frame ${isDarkThumb ? 'pg-thumb-dark' : 'pg-thumb-light'}`}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 10,
                      }}
                    >
                      <div style={{ display: 'flex', gap: 4 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#ef4444' }} />
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#f59e0b' }} />
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} />
                      </div>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 8.5,
                          color: isDarkThumb ? '#64748b' : '#4338ca',
                          fontWeight: 700,
                        }}
                      >
                        {item.codeLabel}
                      </span>
                    </div>

                    <div
                      style={{
                        width: '68%',
                        height: 8,
                        borderRadius: 4,
                        background: isDarkThumb ? '#4f46e5' : '#c7d2fe',
                        marginBottom: 8,
                      }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      <div
                        style={{
                          height: 28,
                          borderRadius: 5,
                          background: isDarkThumb ? 'rgba(255,255,255,0.06)' : '#e2e8f0',
                        }}
                      />
                      <div
                        style={{
                          height: 28,
                          borderRadius: 5,
                          background: isDarkThumb ? 'rgba(255,255,255,0.06)' : '#e2e8f0',
                        }}
                      />
                    </div>

                    {isActive && (
                      <span className="pg-thumb-check">
                        <CheckIcon size={11} />
                      </span>
                    )}
                  </div>

                  <div className="pg-template-meta">
                    <div>
                      <div className="pg-template-name">{item.name}</div>
                      <div className="pg-template-desc">{item.description}</div>
                    </div>
                    <span className="pg-template-tag">{isActive ? 'ACTIVE' : 'PREVIEW'}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pg-publish-row">
            <button type="button" className="pg-btn-secondary" onClick={onBack} disabled={publishing}>
              <ArrowLeftIcon size={14} />
              Back
            </button>
            <button
              type="button"
              className="pg-btn-primary"
              style={{ flex: 1, fontSize: 13 }}
              onClick={onPublish}
              disabled={publishing}
            >
              {publishing ? 'Publishing...' : 'Generate & Publish Portfolio 🚀'}
            </button>
          </div>

          <p className="pg-edge-caption">
            Instant deployment via Cloudflare Workers Edge Network
          </p>
        </aside>

        {/* Live Preview Window */}
        <div className="pg-preview-wrapper">
          <div
            className={`pg-browser-window ${
              viewport === 'tablet' ? 'is-tablet' : viewport === 'mobile' ? 'is-mobile' : ''
            }`}
          >
            <div className="pg-browser-chrome">
              <div className="pg-window-dots" aria-hidden="true">
                <span style={{ background: '#ef4444' }} />
                <span style={{ background: '#f59e0b' }} />
                <span style={{ background: '#22c55e' }} />
              </div>

              <div className="pg-url-bar">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  <LockIcon size={11} />
                  <span>{previewDomain}</span>
                </span>
                <span style={{ color: '#64748b', fontSize: 10 }}>Edge HTTP/3</span>
              </div>

              <div className="pg-viewport-toggles" role="group" aria-label="Preview Viewport">
                <button
                  type="button"
                  className={`pg-viewport-btn ${viewport === 'desktop' ? 'is-active' : ''}`}
                  onClick={() => setViewport('desktop')}
                  title="Desktop preview"
                >
                  <MonitorIcon size={14} />
                </button>
                <button
                  type="button"
                  className={`pg-viewport-btn ${viewport === 'tablet' ? 'is-active' : ''}`}
                  onClick={() => setViewport('tablet')}
                  title="Tablet preview"
                >
                  <TabletIcon size={14} />
                </button>
                <button
                  type="button"
                  className={`pg-viewport-btn ${viewport === 'mobile' ? 'is-active' : ''}`}
                  onClick={() => setViewport('mobile')}
                  title="Mobile preview"
                >
                  <SmartphoneIcon size={14} />
                </button>
              </div>
            </div>

            <PortfolioRenderer
              profile={profile}
              projects={selectedProjects}
              template={template}
              compact
            />
          </div>

          <div className="pg-preview-status">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <span className="pg-dot-green" />
              <span>Real-time compilation synced with Step 1 &amp; Step 2 state</span>
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11.5 }}>
              Bundle Size: 18.4 kB gzip
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
