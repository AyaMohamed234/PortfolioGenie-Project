import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { fetchGitHubRepos, generateAiContent } from '../services/api';
import type { ProfileFormState, RepoItem } from '../types/portfolio';
import { ArrowRightIcon, GitHubIcon } from './Icons';

interface Step1ProfileProps {
  profile: ProfileFormState;
  onChangeProfile: (updated: ProfileFormState) => void;
  onReposLoaded: (repos: RepoItem[], username: string, avatarUrl?: string) => void;
  onContinue: () => void;
  onSkip: () => void;
}

const MAX_BIO = 500;

export function Step1Profile({
  profile,
  onChangeProfile,
  onReposLoaded,
  onContinue,
  onSkip,
}: Step1ProfileProps) {
  const [skillInput, setSkillInput] = useState('');
  const [showGithubDrawer, setShowGithubDrawer] = useState(false);
  const [githubHandle, setGithubHandle] = useState(profile.githubUsername || '');
  const [prefillLoading, setPrefillLoading] = useState(false);
  const [prefillStatus, setPrefillStatus] = useState<string | null>(null);
  const [prefillError, setPrefillError] = useState<string | null>(null);

  const handleFieldChange = <K extends keyof ProfileFormState>(
    field: K,
    value: ProfileFormState[K]
  ) => {
    onChangeProfile({ ...profile, [field]: value });
  };

  const addSkill = (raw: string) => {
    const cleaned = raw.replace(/,/g, '').trim();
    if (!cleaned) return;
    if (profile.coreStack.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setSkillInput('');
      return;
    }
    handleFieldChange('coreStack', [...profile.coreStack, cleaned]);
    setSkillInput('');
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(skillInput);
    } else if (e.key === 'Backspace' && !skillInput && profile.coreStack.length > 0) {
      handleFieldChange('coreStack', profile.coreStack.slice(0, -1));
    }
  };

  const removeSkill = (skillToRemove: string) => {
    handleFieldChange(
      'coreStack',
      profile.coreStack.filter((s) => s !== skillToRemove)
    );
  };

  const handleGithubPrefill = async () => {
    const cleanHandle = githubHandle.trim().replace(/^@/, '');
    if (!cleanHandle) {
      setPrefillError('Please enter a GitHub username to autofill.');
      return;
    }
    setPrefillError(null);
    setPrefillStatus(null);
    setPrefillLoading(true);
    try {
      const [{ analysis, aiContent }, repos] = await Promise.all([
        generateAiContent(cleanHandle),
        fetchGitHubRepos(cleanHandle),
      ]);

      const mergedSkills = Array.from(
        new Set([...(aiContent.skills.core || []), ...(aiContent.skills.tools || [])])
      ).slice(0, 8);

      onChangeProfile({
        ...profile,
        githubUsername: analysis.profile.username,
        fullName: analysis.profile.fullName || cleanHandle,
        headline: aiContent.headline || profile.headline,
        bio: (aiContent.shortBio || analysis.profile.bio || profile.bio).slice(0, MAX_BIO),
        coreStack: mergedSkills.length > 0 ? mergedSkills : profile.coreStack,
        avatarUrl: analysis.profile.avatarUrl || profile.avatarUrl,
        email: analysis.profile.email || profile.email,
        website: analysis.profile.blog || `https://${cleanHandle}.dev`,
        location: analysis.profile.location || profile.location,
        targetRole: aiContent.targetRole || analysis.stats.detectedRole || profile.targetRole,
      });

      if (repos.length > 0) {
        onReposLoaded(repos, analysis.profile.username, analysis.profile.avatarUrl);
      }
      setPrefillStatus(
        `Synced @${analysis.profile.username} (${repos.length} repositories loaded).`
      );
      setShowGithubDrawer(false);
    } catch (err) {
      setPrefillError(
        err instanceof Error
          ? `${err.message} — make sure the backend server is running or edit manually below.`
          : 'Could not reach GitHub analysis service.'
      );
    } finally {
      setPrefillLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (skillInput.trim()) {
      addSkill(skillInput);
    }
    onContinue();
  };

  return (
    <div>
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
          STEP 1 OF 3: PROFILE INFO
        </span>

        <div className="pg-step-bars" aria-hidden="true">
          <span className="pg-step-bar is-active" />
          <span className="pg-step-bar" />
          <span className="pg-step-bar" />
        </div>

        <h1 className="pg-page-title">Create your developer profile</h1>
        <p className="pg-page-subtitle">
          We&apos;ll use this foundation to scaffold and deploy your bespoke portfolio site in
          seconds.
        </p>
      </div>

      <div className="pg-center-card">
        <button
          type="button"
          className="pg-prefill-btn"
          onClick={() => setShowGithubDrawer((prev) => !prev)}
        >
          <GitHubIcon size={17} />
          <span>Prefill from GitHub</span>
          <span className="pg-autofill-tag">Autofill</span>
        </button>

        {showGithubDrawer && (
          <div className="pg-github-drawer">
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', fontWeight: 500 }}>
              Enter your GitHub username to import profile, AI-crafted headline, and repositories:
            </div>
            <div className="pg-github-row">
              <input
                type="text"
                className="pg-input"
                style={{ background: '#ffffff', border: '1px solid #cbd5e1' }}
                placeholder="e.g. gaearon or AyaMohamed234"
                value={githubHandle}
                onChange={(e) => setGithubHandle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleGithubPrefill();
                  }
                }}
              />
              <button
                type="button"
                className="pg-btn-primary"
                style={{ whiteSpace: 'nowrap', padding: '10px 16px', boxShadow: 'none' }}
                onClick={() => void handleGithubPrefill()}
                disabled={prefillLoading}
              >
                {prefillLoading ? 'Syncing...' : 'Fetch & Autofill'}
              </button>
            </div>
            {prefillError && <div className="pg-alert-error">{prefillError}</div>}
          </div>
        )}

        {prefillStatus && (
          <div className="pg-alert-info" style={{ marginTop: 12 }}>
            {prefillStatus}
          </div>
        )}

        <div className="pg-divider">OR ENTER MANUALLY</div>

        <form onSubmit={handleSubmit}>
          <div className="pg-field">
            <div className="pg-field-header">
              <label htmlFor="pg-full-name" className="pg-field-label">
                Full Name
              </label>
              <span className="pg-field-hint">required</span>
            </div>
            <input
              id="pg-full-name"
              type="text"
              className="pg-input"
              value={profile.fullName}
              onChange={(e) => handleFieldChange('fullName', e.target.value)}
              placeholder="Alex Rivers"
              required
            />
          </div>

          <div className="pg-field">
            <div className="pg-field-header">
              <label htmlFor="pg-headline" className="pg-field-label">
                Professional Headline
              </label>
              <span className="pg-field-hint">displayed in hero</span>
            </div>
            <input
              id="pg-headline"
              type="text"
              className="pg-input"
              value={profile.headline}
              onChange={(e) => handleFieldChange('headline', e.target.value)}
              placeholder="Staff Systems Engineer & Open Source Contributor"
              required
            />
          </div>

          <div className="pg-field">
            <div className="pg-field-header">
              <label htmlFor="pg-bio" className="pg-field-label">
                Short Bio
              </label>
              <span className="pg-field-hint">
                {profile.bio.length} / {MAX_BIO}
              </span>
            </div>
            <textarea
              id="pg-bio"
              className="pg-textarea"
              maxLength={MAX_BIO}
              value={profile.bio}
              onChange={(e) => handleFieldChange('bio', e.target.value)}
              placeholder="Describe what you build, your architectural focus, and open-source work..."
            />
          </div>

          <div className="pg-field" style={{ marginBottom: 22 }}>
            <div className="pg-field-header">
              <label htmlFor="pg-skill-input" className="pg-field-label">
                Primary Core Stack
              </label>
              <span className="pg-field-hint">Press Enter or comma</span>
            </div>
            <div className="pg-tags-box">
              {profile.coreStack.map((skill) => (
                <span key={skill} className="pg-skill-chip">
                  <span>{skill}</span>
                  <button
                    type="button"
                    className="pg-skill-remove"
                    onClick={() => removeSkill(skill)}
                    aria-label={`Remove ${skill}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <input
                id="pg-skill-input"
                type="text"
                className="pg-tag-input"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                placeholder="+ Add skill"
              />
            </div>
          </div>

          <button type="submit" className="pg-btn-primary" style={{ width: '100%' }}>
            <span>Save &amp; Continue</span>
            <ArrowRightIcon size={16} />
          </button>
        </form>

        <div className="pg-card-footer-note">
          <span>You can edit or synchronize this anytime in Settings.</span>
          <button type="button" className="pg-btn-ghost-link" onClick={onSkip}>
            Skip for now
          </button>
        </div>
      </div>
    </div>
  );
}
