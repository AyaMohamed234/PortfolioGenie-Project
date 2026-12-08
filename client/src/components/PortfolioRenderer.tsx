import type { ProfileFormState, RepoItem, TemplateId } from '../types/portfolio';
import { ExternalLinkIcon, FileTextIcon, ForkIcon, GitHubIcon, MailIcon, StarIcon } from './Icons';

interface PortfolioRendererProps {
  profile: ProfileFormState;
  projects: RepoItem[];
  template: TemplateId;
  compact?: boolean;
}

function splitHeadline(headline: string): [string, string] {
  const words = headline.trim().split(/\s+/);
  if (words.length <= 2) return [headline, ''];
  const splitIndex = Math.ceil(words.length / 2);
  return [words.slice(0, splitIndex).join(' '), words.slice(splitIndex).join(' ')];
}

export function PortfolioRenderer({
  profile,
  projects,
  template,
  compact = false,
}: PortfolioRendererProps) {
  const initials =
    profile.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'AR';

  const [headPart1, headPart2] = splitHeadline(
    profile.headline || 'Staff Systems Engineer & Open Source Contributor'
  );

  if (template === 'modern-creative') {
    return (
      <div className="pf-light-root" style={compact ? { padding: '24px 26px 34px' } : undefined}>
        <nav className="pf-light-nav">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              className="pf-initials-box"
              style={{ background: '#0f172a', borderRadius: 999 }}
            >
              {initials}
            </span>
            <span className="pf-light-brand">{profile.fullName || 'Alex Rivers'}</span>
          </div>
          <div style={{ display: 'flex', gap: 18, fontSize: 12.5, color: '#64748b' }}>
            <a href="#work">Work</a>
            <a href="#stack">Stack</a>
            <a href={`https://github.com/${profile.githubUsername}`} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href={profile.email ? `mailto:${profile.email}` : '#contact'}>Contact</a>
          </div>
        </nav>

        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 11.5,
              fontFamily: 'var(--font-mono)',
              color: '#4338ca',
              background: '#eef2ff',
              padding: '4px 10px',
              borderRadius: 999,
              marginBottom: 14,
            }}
          >
            <span className="pg-dot-green" />
            {profile.availabilityLabel || 'Available for select advisory & staff roles'}
          </div>
          <h1 className="pf-light-headline" style={compact ? { fontSize: 30 } : { fontSize: 38 }}>
            {profile.headline || 'Staff Systems Engineer & Open Source Contributor'}
          </h1>
          <p style={{ margin: '0 0 18px', maxWidth: 600, fontSize: 14, lineHeight: 1.65, color: '#475569' }}>
            {profile.bio}
          </p>
          <div id="stack" style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 20 }}>
            {profile.coreStack.map((skill) => (
              <span
                key={skill}
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  padding: '4px 10px',
                  borderRadius: 999,
                  background: '#f1f5f9',
                  color: '#334155',
                }}
              >
                {skill}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <a
              href={`https://github.com/${profile.githubUsername}`}
              target="_blank"
              rel="noreferrer"
              className="pg-btn-primary"
              style={{ padding: '9px 16px', fontSize: 12.5, boxShadow: 'none' }}
            >
              <GitHubIcon size={14} />
              Explore GitHub
            </a>
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="pg-btn-secondary"
                style={{ padding: '8px 14px', fontSize: 12.5 }}
              >
                <MailIcon size={13} />
                Get in touch
              </a>
            )}
          </div>
        </div>

        <section id="work">
          <div className="pf-dark-section-head">
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: 17, fontWeight: 700, color: '#0f172a' }}>
              Selected Engineering Work
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#64748b' }}>
              {projects.length} {projects.length === 1 ? 'project' : 'projects'}
            </span>
          </div>
          <div className="pf-dark-projects-grid">
            {projects.map((repo) => (
              <article key={repo.id} className="pf-light-project-card">
                <div>
                  <div className="pf-dark-project-top">
                    <span style={{ fontWeight: 700, fontSize: 13.5, color: '#0f172a' }}>
                      {repo.name}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10.5,
                        padding: '2px 8px',
                        borderRadius: 6,
                        background: '#eef2ff',
                        color: '#4338ca',
                      }}
                    >
                      {repo.language}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: '#475569' }}>
                    {repo.description}
                  </p>
                </div>
                <div className="pf-dark-project-foot" style={{ color: '#64748b' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                    <span className="pg-stat-item">
                      <StarIcon size={12} style={{ color: '#eab308' }} />
                      {repo.stars.toLocaleString()}
                    </span>
                    <span className="pg-stat-item">
                      <ForkIcon size={12} />
                      {repo.forks.toLocaleString()}
                    </span>
                  </span>
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#3729d8', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                  >
                    Source <ExternalLinkIcon size={11} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Default: Minimalist Dark (matching screenshot 03)
  return (
    <div className="pf-dark-root" style={compact ? undefined : { padding: '40px 44px 64px' }}>
      <nav className="pf-dark-nav">
        <div className="pf-dark-brand">
          <span className="pf-initials-box">{initials}</span>
          <span>{profile.fullName || 'Alex Rivers'}</span>
        </div>
        <div className="pf-dark-links">
          <a href="#systems">Systems</a>
          <a href="#systems">Open Source</a>
          <a href={`https://github.com/${profile.githubUsername}`} target="_blank" rel="noreferrer">
            Writing
          </a>
          <a href={profile.email ? `mailto:${profile.email}` : '#contact'}>Contact</a>
        </div>
      </nav>

      <div className="pf-avail-pill">
        <span className="pg-dot-green" />
        <span>{profile.availabilityLabel || 'Available for select advisory & staff roles'}</span>
      </div>

      <h1 className="pf-dark-headline" style={compact ? undefined : { fontSize: 40 }}>
        {headPart1}
        {headPart2 && <span className="pf-dark-headline-accent">{headPart2}</span>}
      </h1>

      <p className="pf-dark-bio">{profile.bio}</p>

      <div className="pf-dark-skills">
        {profile.coreStack.map((skill) => (
          <span key={skill} className="pf-dark-skill">
            {skill}
          </span>
        ))}
      </div>

      <div className="pf-dark-ctas">
        <a
          href={profile.website || `https://github.com/${profile.githubUsername}`}
          target="_blank"
          rel="noreferrer"
          className="pf-dark-resume-btn"
        >
          <FileTextIcon size={14} />
          Read Resume
        </a>
        <a
          href={`https://github.com/${profile.githubUsername}`}
          target="_blank"
          rel="noreferrer"
          className="pf-dark-social-link"
        >
          &lt;&gt; GitHub
        </a>
        <a
          href={profile.linkedin || 'https://linkedin.com'}
          target="_blank"
          rel="noreferrer"
          className="pf-dark-social-link"
        >
          LinkedIn
        </a>
        <a
          href={profile.email ? `mailto:${profile.email}` : '#contact'}
          className="pf-dark-social-link"
        >
          <MailIcon size={13} />
          Contact
        </a>
      </div>

      <section id="systems">
        <div className="pf-dark-section-head">
          <div className="pf-dark-section-title">
            <span className="pf-dark-section-bar" />
            <span>Featured Open Source &amp; Systems</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#64748b' }}>
            {projects.length} {projects.length === 1 ? 'repository' : 'repositories'} pinned
          </span>
        </div>

        <div className="pf-dark-projects-grid">
          {projects.map((repo) => (
            <article key={repo.id} className="pf-dark-project-card">
              <div>
                <div className="pf-dark-project-top">
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pf-dark-project-title"
                  >
                    {repo.name}
                  </a>
                  <span className="pf-dark-lang-pill">{repo.language}</span>
                </div>
                <p className="pf-dark-project-desc">{repo.description}</p>
              </div>
              <div className="pf-dark-project-foot">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                  <span className="pg-stat-item">
                    <StarIcon size={11} style={{ color: '#94a3b8' }} />
                    {repo.stars.toLocaleString()}
                  </span>
                  <span>{repo.forks.toLocaleString()} forks</span>
                </span>
                <span style={{ color: '#34d399' }}>
                  {repo.topics[repo.topics.length - 1] || 'active'}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
