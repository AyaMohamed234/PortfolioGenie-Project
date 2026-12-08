import { useState } from 'react';
import type { ProfileFormState, RepoItem, TemplateId } from '../types/portfolio';
import { buildStaticPortfolioHtml } from '../utils/htmlExport';
import { CheckIcon, CloseIcon, CopyIcon, DownloadIcon, RepoCodeIcon } from './Icons';

interface SourceExportModalProps {
  isOpen: boolean;
  profile: ProfileFormState;
  projects: RepoItem[];
  template: TemplateId;
  slug: string;
  onClose: () => void;
}

export function SourceExportModal({
  isOpen,
  profile,
  projects,
  template,
  slug,
  onClose,
}: SourceExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const html = buildStaticPortfolioHtml(profile, projects, template);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'portfolio'}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="pg-modal-backdrop" onClick={onClose}>
      <div className="pg-modal is-wide" onClick={(e) => e.stopPropagation()}>
        <div className="pg-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="pg-selection-icon">
              <RepoCodeIcon size={18} />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>
                Generated Static Bundle (`index.html`)
              </h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Zero-dependency production HTML5 + CSS export for {profile.fullName}
              </span>
            </div>
          </div>
          <button type="button" className="pg-modal-close" onClick={onClose} aria-label="Close">
            <CloseIcon size={15} />
          </button>
        </div>

        <pre className="pg-code-block">{html}</pre>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
          <button type="button" className="pg-btn-secondary" onClick={handleCopy}>
            {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
            {copied ? 'Copied HTML' : 'Copy HTML'}
          </button>
          <button type="button" className="pg-btn-primary" onClick={handleDownload}>
            <DownloadIcon size={15} />
            Download `index.html`
          </button>
        </div>
      </div>
    </div>
  );
}
