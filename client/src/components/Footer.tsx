export type FooterTopic = 'docs' | 'cli' | 'support';

interface FooterProps {
  onOpenInfo: (topic: FooterTopic) => void;
}

export function Footer({ onOpenInfo }: FooterProps) {
  return (
    <footer className="pg-footer">
      <div className="pg-footer-inner">
        <span>© 2026 PortfolioGenie Systems Inc. Engineering minimalist developer portfolios.</span>
        <div className="pg-footer-links">
          <button type="button" className="pg-footer-btn" onClick={() => onOpenInfo('docs')}>
            Documentation
          </button>
          <button type="button" className="pg-footer-btn" onClick={() => onOpenInfo('cli')}>
            CLI Guide
          </button>
          <button type="button" className="pg-footer-btn" onClick={() => onOpenInfo('support')}>
            Support
          </button>
        </div>
      </div>
    </footer>
  );
}
