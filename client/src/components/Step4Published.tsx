import { useState } from 'react';
import type { PublishedPortfolio } from '../types/portfolio';
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  EditIcon,
  ExternalLinkIcon,
  GitHubIcon,
  GlobeIcon,
  PaletteIcon,
} from './Icons';

interface Step4PublishedProps {
  deployment: PublishedPortfolio;
  onVisitLiveSite: () => void;
  onViewSourceCode: () => void;
  onReturnDashboard: () => void;
  onChangeTheme: () => void;
  onEditProfile: () => void;
}

export function Step4Published({
  deployment,
  onVisitLiveSite,
  onViewSourceCode,
  onReturnDashboard,
  onChangeTheme,
  onEditProfile,
}: Step4PublishedProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?portfolio=${encodeURIComponent(deployment.slug)}`
      : deployment.liveUrl;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard failures
    }
  };

  return (
    <div>
      <div className="pg-step-header" style={{ marginBottom: 22 }}>
        <span className="pg-step-pill" style={{ background: '#ffffff', border: '1px solid #e2e8f0' }}>
          <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }} aria-hidden="true">
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--brand-primary)' }} />
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--brand-primary)' }} />
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--brand-primary)' }} />
          </span>
          <span style={{ color: 'var(--text-primary)' }}>
            DEPLOY SUCCESSFUL • ALL 4 STEPS COMPLETED
          </span>
          <CheckIcon size={12} style={{ color: 'var(--brand-primary)' }} />
        </span>
      </div>

      <div className="pg-center-card" style={{ maxWidth: 580 }}>
        <div className="pg-deploy-card-top">
          <span className="pg-step-counter-mono">STEP 04 / 04</span>
        </div>

        <div className="pg-success-circle">
          <CheckIcon size={24} />
        </div>

        <h1
          className="pg-page-title"
          style={{ textAlign: 'center', fontSize: 30, marginBottom: 10 }}
        >
          Your Portfolio is Live!
        </h1>
        <p
          className="pg-page-subtitle"
          style={{ textAlign: 'center', fontSize: 14, marginBottom: 24 }}
        >
          Static artifacts (optimized HTML5, CSS, and JS bundles) generated and deployed to your
          personal repository branch.
        </p>

        {/* Live Production Site Card */}
        <div className="pg-deploy-item">
          <div className="pg-deploy-item-left">
            <div className="pg-deploy-icon is-indigo">
              <GlobeIcon size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="pg-deploy-label">
                <span>LIVE PRODUCTION SITE</span>
                <span className="pg-connected-pill" style={{ padding: '1px 7px', fontSize: 10 }}>
                  <span className="pg-dot-green" />
                  ONLINE
                </span>
              </div>
              <div className="pg-deploy-url">{deployment.liveUrl}</div>
            </div>
          </div>

          <button
            type="button"
            className="pg-btn-primary"
            style={{ padding: '9px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}
            onClick={onVisitLiveSite}
          >
            <span>Visit Live Site</span>
            <ExternalLinkIcon size={13} />
          </button>
        </div>

        {/* Source Repository Card */}
        <div className="pg-deploy-item" style={{ marginBottom: 18 }}>
          <div className="pg-deploy-item-left">
            <div className="pg-deploy-icon is-dark">
              <GitHubIcon size={18} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="pg-deploy-label">
                <span>SOURCE REPOSITORY</span>
                <span className="pg-public-badge">PUBLIC</span>
              </div>
              <div className="pg-deploy-url is-dark">{deployment.sourceRepoUrl}</div>
            </div>
          </div>

          <button
            type="button"
            className="pg-btn-secondary"
            style={{ padding: '9px 14px', fontSize: 12.5, whiteSpace: 'nowrap' }}
            onClick={onViewSourceCode}
          >
            <span>View Code</span>
            <ExternalLinkIcon size={13} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button type="button" className="pg-btn-soft" onClick={() => void handleCopy()}>
            {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
            <span>{copied ? 'Copied URL!' : 'Copy URL'}</span>
          </button>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            {deployment.backendSynced
              ? `Synced to server slug: ${deployment.slug}`
              : `Saved locally (${deployment.slug})`}
          </span>
        </div>

        <div className="pg-deploy-bottom">
          <button
            type="button"
            className="pg-btn-ghost-link"
            style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
            onClick={onReturnDashboard}
          >
            <ArrowLeftIcon size={14} />
            <span>Return to Dashboard</span>
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="pg-btn-ghost-link"
              style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              onClick={onChangeTheme}
            >
              <PaletteIcon size={14} />
              <span>Change Theme</span>
            </button>
            <button
              type="button"
              className="pg-btn-soft"
              style={{
                padding: '8px 12px',
                fontSize: 12.5,
                background: '#eef2ff',
                color: 'var(--brand-primary)',
                borderColor: '#dce3fa',
              }}
              onClick={onEditProfile}
            >
              <EditIcon size={13} />
              <span>Edit Profile Info</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
