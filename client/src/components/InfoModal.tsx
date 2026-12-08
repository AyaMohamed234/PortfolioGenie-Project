import type { FooterTopic } from './Footer';
import { CloseIcon } from './Icons';

interface InfoModalProps {
  topic: FooterTopic | null;
  onClose: () => void;
}

const CONTENT: Record<FooterTopic, { title: string; subtitle: string; body: string[]; code?: string }> = {
  docs: {
    title: 'PortfolioGenie Documentation',
    subtitle: '4-step pipeline from GitHub activity to live static deployment',
    body: [
      '1. Profile & GitHub Prefill: Enter your developer identity manually or import your public profile and AI-crafted headline via /api/ai/generate-content.',
      '2. Repository Selection: Filter by language or star count and pin 3 to 6 high-impact projects for recruiter clarity.',
      '3. Template & Live Preview: Switch between Minimalist Dark and Modern Creative with real-time desktop, tablet, and mobile viewports.',
      '4. Deployment & Export: Publish to the backend database and download standalone HTML/CSS artifacts.',
    ],
  },
  cli: {
    title: 'PortfolioGenie API & CLI Guide',
    subtitle: 'Generate or inspect portfolios directly from your terminal',
    body: [
      'Run the backend server on port 5000 and query the REST API endpoints directly:',
    ],
    code: `# Analyze a GitHub profile
curl http://localhost:5000/api/github/analyze/alexrivers

# Generate AI portfolio content
curl -X POST http://localhost:5000/api/ai/generate-content \\
  -H "Content-Type: application/json" \\
  -d '{"username":"alexrivers"}'

# Generate and store a portfolio
curl -X POST http://localhost:5000/api/portfolios/generate \\
  -H "Content-Type: application/json" \\
  -d '{"username":"alexrivers"}'`,
  },
  support: {
    title: 'Support & Troubleshooting',
    subtitle: 'Common checks when syncing GitHub repositories',
    body: [
      '• GitHub Rate Limit: Without a GITHUB_TOKEN in server/.env, GitHub allows 60 unauthenticated requests per hour.',
      '• AI Headline Generation: Set GEMINI_API_KEY in server/.env to enable Gemini LLM copywriting; otherwise PortfolioGenie uses its built-in heuristic generator.',
      '• Offline Mode: If the backend server is stopped, the frontend continues to save your wizard draft and deployments locally in your browser.',
    ],
  },
};

export function InfoModal({ topic, onClose }: InfoModalProps) {
  if (!topic) return null;
  const info = CONTENT[topic];

  return (
    <div className="pg-modal-backdrop" onClick={onClose}>
      <div className="pg-modal" onClick={(e) => e.stopPropagation()}>
        <div className="pg-modal-head">
          <div>
            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{info.title}</h3>
            <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>{info.subtitle}</span>
          </div>
          <button type="button" className="pg-modal-close" onClick={onClose} aria-label="Close">
            <CloseIcon size={15} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          {info.body.map((paragraph) => (
            <p key={paragraph} style={{ margin: 0 }}>
              {paragraph}
            </p>
          ))}
          {info.code && <pre className="pg-code-block">{info.code}</pre>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
          <button type="button" className="pg-btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
