import { useMemo, useState } from 'react';
import { formatRelativeAge, getLanguageColor } from '../data/mockRepos';
import { analyzeGitHubUser, fetchGitHubRepos } from '../services/api';
import type { ProfileFormState, RepoItem } from '../types/portfolio';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
  FolderIcon,
  ForkIcon,
  ListCheckIcon,
  RefreshIcon,
  RepoCodeIcon,
  SearchIcon,
  StarIcon,
} from './Icons';

interface Step2RepositoriesProps {
  profile: ProfileFormState;
  repos: RepoItem[];
  selectedIds: number[];
  onToggleRepo: (id: number) => void;
  onReposSync: (repos: RepoItem[], username: string, avatarUrl?: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

type FilterTab = 'all' | 'selected' | 'starred' | string;

export function Step2Repositories({
  profile,
  repos,
  selectedIds,
  onToggleRepo,
  onReposSync,
  onBack,
  onContinue,
}: Step2RepositoriesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [syncing, setSyncing] = useState(false);
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [accountInput, setAccountInput] = useState(profile.githubUsername || '');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const topLanguages = useMemo(() => {
    const counts = new Map<string, number>();
    repos.forEach((repo) => {
      if (repo.language && repo.language !== 'Code') {
        counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
      }
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([lang]) => lang);
  }, [repos]);

  const filteredRepos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return repos.filter((repo) => {
      if (activeFilter === 'selected' && !selectedSet.has(repo.id)) return false;
      if (activeFilter === 'starred' && repo.stars < 1) return false;
      if (
        activeFilter !== 'all' &&
        activeFilter !== 'selected' &&
        activeFilter !== 'starred' &&
        repo.language !== activeFilter
      ) {
        return false;
      }

      if (!q) return true;
      return (
        repo.name.toLowerCase().includes(q) ||
        repo.description.toLowerCase().includes(q) ||
        repo.language.toLowerCase().includes(q) ||
        repo.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [repos, searchQuery, activeFilter, selectedSet]);

  const syncFromGitHub = async (targetUsername: string) => {
    const clean = targetUsername.trim().replace(/^@/, '');
    if (!clean) return;
    setSyncing(true);
    setSyncError(null);
    setSyncMessage(null);
    try {
      const [analysis, fetchedRepos] = await Promise.all([
        analyzeGitHubUser(clean),
        fetchGitHubRepos(clean),
      ]);
      onReposSync(fetchedRepos, analysis.profile.username, analysis.profile.avatarUrl);
      setSyncMessage(
        `Synchronized ${fetchedRepos.length} repositories for @${analysis.profile.username}.`
      );
      setSwitchingAccount(false);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Unable to fetch repositories from backend.'
      );
    } finally {
      setSyncing(false);
    }
  };

  const selectedCount = selectedIds.length;
  const isBalanced = selectedCount >= 3 && selectedCount <= 6;

  return (
    <div className="pg-repo-container">
      <div className="pg-step-header">
        <span className="pg-step-pill">
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: 'var(--brand-primary)',
            }}
          />
          STEP 2 OF 3: SELECT PROJECTS
        </span>

        <div className="pg-step-bars" aria-hidden="true">
          <span className="pg-step-bar is-done" />
          <span className="pg-step-bar is-active" />
          <span className="pg-step-bar" />
        </div>

        <h1 className="pg-page-title">Select projects to showcase</h1>
        <p className="pg-page-subtitle">
          Choose the repositories you want PortfolioGenie to feature on your personal portfolio
          site. You can customize descriptions, tags, and media later.
        </p>
      </div>

      {/* Connected GitHub Account Card */}
      <div className="pg-account-bar">
        <div className="pg-account-left">
          <img
            src={profile.avatarUrl}
            alt={profile.githubUsername}
            className="pg-account-avatar"
          />
          <div className="pg-account-meta">
            <div className="pg-account-title">
              <span>@{profile.githubUsername || 'alexrivers'}</span>
              <span className="pg-connected-pill">
                <span className="pg-dot-green" />
                Connected
              </span>
            </div>
            <div className="pg-account-sub">
              <FolderIcon size={13} />
              <span>{repos.length} public repositories synchronized</span>
            </div>
          </div>
        </div>

        <div className="pg-account-actions">
          <button
            type="button"
            className="pg-btn-soft"
            onClick={() => void syncFromGitHub(profile.githubUsername || 'alexrivers')}
            disabled={syncing}
          >
            <RefreshIcon size={14} />
            {syncing ? 'Syncing...' : 'Sync Repos'}
          </button>
          <button
            type="button"
            className="pg-btn-ghost-link"
            style={{ color: 'var(--text-secondary)' }}
            onClick={() => setSwitchingAccount((prev) => !prev)}
          >
            Switch Account <ExternalLinkIcon size={12} style={{ marginLeft: 3 }} />
          </button>
        </div>
      </div>

      {switchingAccount && (
        <div className="pg-github-drawer" style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600 }}>Switch GitHub Username</div>
          <div className="pg-github-row">
            <input
              type="text"
              className="pg-input"
              style={{ background: '#ffffff', border: '1px solid #cbd5e1' }}
              placeholder="Enter GitHub username..."
              value={accountInput}
              onChange={(e) => setAccountInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void syncFromGitHub(accountInput);
                }
              }}
            />
            <button
              type="button"
              className="pg-btn-primary"
              style={{ boxShadow: 'none' }}
              onClick={() => void syncFromGitHub(accountInput)}
              disabled={syncing}
            >
              {syncing ? 'Loading...' : 'Load Repos'}
            </button>
          </div>
        </div>
      )}

      {syncMessage && (
        <div className="pg-alert-info" style={{ marginBottom: 14 }}>
          {syncMessage}
        </div>
      )}
      {syncError && (
        <div className="pg-alert-error" style={{ marginBottom: 14 }}>
          {syncError}
        </div>
      )}

      {/* Search & Filters */}
      <div className="pg-filter-toolbar">
        <div className="pg-search-wrap">
          <span className="pg-search-icon">
            <SearchIcon size={15} />
          </span>
          <input
            type="text"
            className="pg-search-input"
            placeholder="Search repositories by name, language, or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="pg-filter-pills">
          <button
            type="button"
            className={`pg-filter-pill ${activeFilter === 'all' ? 'is-dark' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            All ({repos.length})
          </button>
          <button
            type="button"
            className={`pg-filter-pill ${activeFilter === 'selected' ? 'is-indigo' : ''}`}
            style={
              activeFilter !== 'selected'
                ? { background: '#eef2ff', color: 'var(--brand-indigo)', borderColor: '#dce3fa' }
                : undefined
            }
            onClick={() => setActiveFilter('selected')}
          >
            Selected {selectedCount}
          </button>
          <button
            type="button"
            className={`pg-filter-pill ${activeFilter === 'starred' ? 'is-dark' : ''}`}
            onClick={() => setActiveFilter('starred')}
          >
            <StarIcon size={12} style={{ color: '#eab308' }} />
            Starred
          </button>
          {topLanguages.map((lang) => (
            <button
              key={lang}
              type="button"
              className={`pg-filter-pill ${activeFilter === lang ? 'is-dark' : ''}`}
              onClick={() => setActiveFilter(activeFilter === lang ? 'all' : lang)}
            >
              <span
                className="pg-lang-dot"
                style={{ background: getLanguageColor(lang) }}
              />
              {lang}
            </button>
          ))}
        </div>
      </div>

      {/* Repository Grid */}
      {filteredRepos.length === 0 ? (
        <div
          className="pg-center-card"
          style={{ maxWidth: '100%', textAlign: 'center', marginBottom: 22 }}
        >
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 14 }}>
            No repositories match your current search or filter.
          </p>
        </div>
      ) : (
        <div className="pg-repo-grid">
          {filteredRepos.map((repo) => {
            const isSelected = selectedSet.has(repo.id);
            return (
              <div
                key={repo.id}
                role="button"
                tabIndex={0}
                className={`pg-repo-card ${isSelected ? 'is-selected' : ''}`}
                onClick={() => onToggleRepo(repo.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onToggleRepo(repo.id);
                  }
                }}
              >
                <div>
                  <div className="pg-repo-top">
                    <div className="pg-repo-name-row">
                      <RepoCodeIcon size={15} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                      <span>{repo.name}</span>
                    </div>
                    <div className="pg-repo-actions">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="pg-repo-ext-link"
                        title={`Open ${repo.name} on GitHub`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLinkIcon size={14} />
                      </a>
                      <span className={`pg-checkbox-box ${isSelected ? 'is-checked' : ''}`}>
                        {isSelected && <CheckIcon size={12} />}
                      </span>
                    </div>
                  </div>
                  <p className="pg-repo-desc" style={{ marginTop: 8 }}>
                    {repo.description}
                  </p>
                </div>

                <div className="pg-repo-footer">
                  <div className="pg-repo-stats">
                    <span className="pg-stat-item">
                      <span
                        className="pg-lang-dot"
                        style={{ background: getLanguageColor(repo.language) }}
                      />
                      <span>{repo.language}</span>
                    </span>
                    <span className="pg-stat-item">
                      <StarIcon size={12} style={{ color: isSelected ? '#eab308' : '#94a3b8' }} />
                      <span>{repo.stars.toLocaleString()}</span>
                    </span>
                    <span className="pg-stat-item">
                      <ForkIcon size={12} />
                      <span>{repo.forks.toLocaleString()}</span>
                    </span>
                  </div>
                  <span>{formatRelativeAge(repo.updatedAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selection Summary Footer Bar */}
      <div className="pg-selection-bar">
        <div className="pg-selection-left">
          <div className="pg-selection-icon">
            <ListCheckIcon size={18} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
              <strong style={{ fontSize: 14 }}>
                {selectedCount} {selectedCount === 1 ? 'repository' : 'repositories'} selected
              </strong>
              <span className={`pg-status-badge ${isBalanced ? 'is-good' : 'is-warn'}`}>
                {isBalanced
                  ? 'Balanced'
                  : selectedCount < 3
                    ? 'Select 3–6'
                    : 'Above 6'}
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
              Recommended: 3 to 6 top projects for maximum impact and recruiter attention.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="pg-btn-soft" onClick={onBack}>
            <ArrowLeftIcon size={14} />
            Back
          </button>
          <button
            type="button"
            className="pg-btn-primary"
            onClick={onContinue}
            disabled={selectedCount === 0}
          >
            <span>Continue to Templates</span>
            <ArrowRightIcon size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
