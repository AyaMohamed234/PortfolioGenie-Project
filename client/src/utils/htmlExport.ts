import type { ProfileFormState, RepoItem, TemplateId } from '../types/portfolio';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function buildStaticPortfolioHtml(
  profile: ProfileFormState,
  projects: RepoItem[],
  template: TemplateId
): string {
  const isDark = template === 'minimalist-dark';
  const initials = profile.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'PG';

  const stackTags = profile.coreStack
    .map((skill) => `<span class="chip">${escapeHtml(skill)}</span>`)
    .join('\n          ');

  const projectCards = projects
    .map(
      (repo) => `<article class="card">
        <div class="card-head">
          <h3>${escapeHtml(repo.name)}</h3>
          <span class="lang">${escapeHtml(repo.language)}</span>
        </div>
        <p>${escapeHtml(repo.description)}</p>
        <div class="card-meta">
          <span>★ ${repo.stars.toLocaleString()} &nbsp; ⑂ ${repo.forks.toLocaleString()}</span>
          <a href="${escapeHtml(repo.htmlUrl)}" target="_blank" rel="noreferrer">View Repo ↗</a>
        </div>
      </article>`
    )
    .join('\n      ');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(profile.fullName)} — ${escapeHtml(profile.headline)}</title>
  <style>
    :root {
      --bg: ${isDark ? '#080d1a' : '#fcfcfd'};
      --surface: ${isDark ? '#0f1629' : '#ffffff'};
      --text: ${isDark ? '#f8fafc' : '#0f172a'};
      --muted: ${isDark ? '#94a3b8' : '#475569'};
      --border: ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'};
      --accent: ${isDark ? '#4338ca' : '#3729d8'};
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: ${isDark ? "'Inter', system-ui, sans-serif" : "'Georgia', serif"};
      background: var(--bg);
      color: var(--text);
      line-height: 1.6;
    }
    .wrap { max-width: 960px; margin: 0 auto; padding: 48px 24px 80px; }
    header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 56px; }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; }
    .badge { width: 32px; height: 32px; border-radius: 8px; background: var(--accent); color: #fff; display: grid; place-items: center; font-size: 12px; }
    h1 { font-size: clamp(2rem, 5vw, 3rem); line-height: 1.15; margin: 16px 0; }
    .bio { max-width: 640px; color: var(--muted); font-size: 1.05rem; margin-bottom: 24px; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 28px; }
    .chip { font-size: 0.82rem; padding: 5px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--surface); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-top: 24px; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; }
    .card-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .card h3 { margin: 0; font-size: 1.05rem; }
    .lang { font-size: 0.75rem; padding: 3px 8px; border-radius: 6px; background: rgba(99,102,241,0.14); color: ${isDark ? '#a5b4fc' : '#4338ca'}; }
    .card p { margin: 0; color: var(--muted); font-size: 0.92rem; }
    .card-meta { display: flex; justify-content: space-between; font-size: 0.82rem; color: var(--muted); }
    .card-meta a { color: ${isDark ? '#818cf8' : '#3729d8'}; text-decoration: none; font-weight: 600; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="brand">
        <span class="badge">${escapeHtml(initials)}</span>
        <span>${escapeHtml(profile.fullName)}</span>
      </div>
      <nav style="display:flex;gap:18px;font-size:0.9rem;color:var(--muted);">
        <a href="#projects" style="color:inherit;text-decoration:none;">Projects</a>
        <a href="https://github.com/${escapeHtml(profile.githubUsername)}" target="_blank" style="color:inherit;text-decoration:none;">GitHub</a>
      </nav>
    </header>
    <main>
      <h1>${escapeHtml(profile.headline)}</h1>
      <p class="bio">${escapeHtml(profile.bio)}</p>
      <div class="chips">
        ${stackTags}
      </div>
      <section id="projects">
        <h2 style="font-size:1.15rem;margin-top:40px;">Featured Open Source &amp; Systems</h2>
        <div class="grid">
          ${projectCards}
        </div>
      </section>
    </main>
  </div>
</body>
</html>`;
}
