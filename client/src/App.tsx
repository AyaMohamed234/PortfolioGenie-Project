import { useEffect, useMemo, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { DashboardView } from './components/DashboardView';
import { Footer, type FooterTopic } from './components/Footer';
import { ArrowLeftIcon, RepoCodeIcon } from './components/Icons';
import { InfoModal } from './components/InfoModal';
import { Navbar } from './components/Navbar';
import { PortfolioRenderer } from './components/PortfolioRenderer';
import { SourceExportModal } from './components/SourceExportModal';
import { Step1Profile } from './components/Step1Profile';
import { Step2Repositories } from './components/Step2Repositories';
import { Step3Templates } from './components/Step3Templates';
import { Step4Published } from './components/Step4Published';
import {
  DEFAULT_PROFILE,
  DEFAULT_SELECTED_REPO_IDS,
  DEMO_REPOS,
} from './data/mockRepos';
import {
  checkBackendHealth,
  fetchCurrentUser,
  generatePortfolioOnServer,
  getMyPortfolios,
  getPortfolioBySlug,
  updatePortfolioOnServer,
} from './services/api';
import type {
  AppView,
  AuthUser,
  BackendPortfolioRecord,
  ProfileFormState,
  PublishedPortfolio,
  RepoItem,
  TemplateId,
  WizardStep,
} from './types/portfolio';

const STORAGE_KEYS = {
  profile: 'pg_profile_draft_v1',
  repos: 'pg_repos_draft_v1',
  selectedIds: 'pg_selected_repos_v1',
  template: 'pg_template_draft_v1',
  deployments: 'pg_deployments_v1',
  token: 'pg_auth_token_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function mapServerPortfolio(record: BackendPortfolioRecord): PublishedPortfolio {
  const mappedTemplate: TemplateId =
    record.theme?.template === 'creative' ? 'modern-creative' : 'minimalist-dark';
  const username =
    record.socials?.github?.replace(/^https?:\/\/github\.com\//i, '') || record.slug;

  return {
    id: record.id || record.slug,
    slug: record.slug,
    liveUrl: `${username}.github.io/portfolio`,
    sourceRepoUrl: `github.com/${username}/portfolio`,
    template: mappedTemplate,
    publishedAt: record.updatedAt || record.createdAt || new Date().toISOString(),
    backendSynced: true,
    profile: {
      fullName: record.personalInfo.fullName,
      headline: record.personalInfo.headline,
      bio: record.personalInfo.bio,
      coreStack: record.skills?.core || [],
      githubUsername: username,
      avatarUrl: record.personalInfo.avatarUrl || DEFAULT_PROFILE.avatarUrl,
      email: record.socials?.email || '',
      website: record.socials?.website || '',
      linkedin: record.socials?.linkedin || '',
      location: record.personalInfo.location || '',
      availabilityLabel: DEFAULT_PROFILE.availabilityLabel,
      targetRole: record.personalInfo.targetRole || '',
    },
    projects: (record.projects || []).map((p, idx) => ({
      id: idx + 1000,
      name: p.title,
      description: p.description,
      htmlUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      language: p.technologies[0] || 'TypeScript',
      stars: 0,
      forks: 0,
      updatedAt: new Date().toISOString(),
      topics: p.technologies,
    })),
  };
}

function getInitialSharedPortfolio(): PublishedPortfolio | null {
  if (typeof window === 'undefined') return null;
  const slugParam = new URLSearchParams(window.location.search).get('portfolio');
  if (!slugParam) return null;
  return (
    loadJson<PublishedPortfolio[]>(STORAGE_KEYS.deployments, []).find(
      (d) => d.slug === slugParam
    ) || null
  );
}

export function App() {
  const [initialShared] = useState<PublishedPortfolio | null>(() =>
    getInitialSharedPortfolio()
  );
  const [view, setView] = useState<AppView>(() => (initialShared ? 'live' : 'wizard'));
  const [step, setStep] = useState<WizardStep>(1);

  const [profile, setProfile] = useState<ProfileFormState>(() =>
    loadJson(STORAGE_KEYS.profile, DEFAULT_PROFILE)
  );
  const [repos, setRepos] = useState<RepoItem[]>(() =>
    loadJson(STORAGE_KEYS.repos, DEMO_REPOS)
  );
  const [selectedRepoIds, setSelectedRepoIds] = useState<number[]>(() =>
    loadJson(STORAGE_KEYS.selectedIds, DEFAULT_SELECTED_REPO_IDS)
  );
  const [template, setTemplate] = useState<TemplateId>(() =>
    loadJson(STORAGE_KEYS.template, 'minimalist-dark')
  );

  const [deployments, setDeployments] = useState<PublishedPortfolio[]>(() =>
    loadJson(STORAGE_KEYS.deployments, [])
  );
  const [activeDeployment, setActiveDeployment] = useState<PublishedPortfolio | null>(null);
  const [livePortfolio, setLivePortfolio] = useState<PublishedPortfolio | null>(
    () => initialShared
  );

  const [token, setToken] = useState<string | null>(() => localStorage.getItem(STORAGE_KEYS.token));
  const [user, setUser] = useState<AuthUser | null>(null);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [exportTarget, setExportTarget] = useState<{
    profile: ProfileFormState;
    projects: RepoItem[];
    template: TemplateId;
    slug: string;
  } | null>(null);
  const [infoTopic, setInfoTopic] = useState<FooterTopic | null>(null);

  // Persist drafts locally
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.repos, JSON.stringify(repos));
  }, [repos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.selectedIds, JSON.stringify(selectedRepoIds));
  }, [selectedRepoIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.template, JSON.stringify(template));
  }, [template]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.deployments, JSON.stringify(deployments));
  }, [deployments]);

  // Check backend health & restore session + handle ?portfolio=slug links
  useEffect(() => {
    void checkBackendHealth().then(setBackendOnline);

    if (token) {
      void fetchCurrentUser(token)
        .then((res) => {
          setUser(res.user);
          return getMyPortfolios(token);
        })
        .then((serverList) => {
          if (serverList.length > 0) {
            const mapped = serverList.map(mapServerPortfolio);
            setDeployments((prev) => {
              const bySlug = new Map(prev.map((p) => [p.slug, p]));
              mapped.forEach((m) => bySlug.set(m.slug, m));
              return Array.from(bySlug.values());
            });
          }
        })
        .catch(() => {
          localStorage.removeItem(STORAGE_KEYS.token);
          setToken(null);
          setUser(null);
        });
    }

    const params = new URLSearchParams(window.location.search);
    const slugParam = params.get('portfolio');
    if (slugParam && !initialShared) {
      void getPortfolioBySlug(slugParam)
        .then((record) => {
          setLivePortfolio(mapServerPortfolio(record));
          setView('live');
        })
        .catch(() => {
          // Keep default view if slug not found
        });
    }
  }, [token, initialShared]);

  const selectedProjects = useMemo(() => {
    const idSet = new Set(selectedRepoIds);
    const chosen = repos.filter((r) => idSet.has(r.id));
    return chosen.length > 0 ? chosen : repos.slice(0, 4);
  }, [repos, selectedRepoIds]);

  const handleToggleRepo = (id: number) => {
    setSelectedRepoIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleReposLoaded = (
    loadedRepos: RepoItem[],
    username: string,
    avatarUrl?: string
  ) => {
    setRepos(loadedRepos);
    const topIds = loadedRepos.slice(0, 4).map((r) => r.id);
    setSelectedRepoIds(topIds);
    setProfile((prev) => ({
      ...prev,
      githubUsername: username,
      avatarUrl: avatarUrl || prev.avatarUrl,
    }));
  };

  const handlePublish = async () => {
    setPublishing(true);
    setPublishError(null);

    const handleSlug = (profile.githubUsername || profile.fullName || 'alexrivers')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '') || 'developer';

    const localSlug = `${handleSlug}-${Math.random().toString(36).substring(2, 6)}`;
    let finalSlug = localSlug;
    let backendSynced = false;

    try {
      if (backendOnline) {
        const created = await generatePortfolioOnServer(
          profile.githubUsername || handleSlug,
          token
        );
        finalSlug = created.slug;
        await updatePortfolioOnServer(
          finalSlug,
          {
            personalInfo: {
              fullName: profile.fullName,
              headline: profile.headline,
              bio: profile.bio,
              avatarUrl: profile.avatarUrl,
              location: profile.location || undefined,
              targetRole: profile.targetRole || profile.headline,
            },
            socials: {
              github: `https://github.com/${profile.githubUsername || handleSlug}`,
              email: profile.email || undefined,
              website: profile.website || undefined,
              linkedin: profile.linkedin || undefined,
            },
            skills: {
              core: profile.coreStack,
              tools: [],
              learning: [],
            },
            projects: selectedProjects.map((repo) => ({
              title: repo.name,
              description: repo.description,
              githubUrl: repo.htmlUrl,
              liveUrl: repo.liveUrl,
              technologies: [repo.language, ...repo.topics.slice(0, 3)].filter(Boolean),
              keyFeatures: repo.bulletPoints || [],
              featured: true,
            })),
            theme: {
              template: template === 'modern-creative' ? 'creative' : 'modern',
              primaryColor: '#3729D8',
              font: template === 'modern-creative' ? 'Newsreader' : 'Inter',
            },
          },
          token
        );
        backendSynced = true;
      }
    } catch {
      // Gracefully continue with local deployment if GitHub handle is demo-only or backend unavailable
      backendSynced = false;
    } finally {
      const deployment: PublishedPortfolio = {
        id: finalSlug,
        slug: finalSlug,
        liveUrl: `${handleSlug}.github.io/portfolio`,
        sourceRepoUrl: `github.com/${handleSlug}/portfolio`,
        template,
        publishedAt: new Date().toISOString(),
        profile: { ...profile },
        projects: [...selectedProjects],
        backendSynced,
      };

      setDeployments((prev) => [deployment, ...prev.filter((d) => d.slug !== deployment.slug)]);
      setActiveDeployment(deployment);
      setStep(4);
      setPublishing(false);
    }
  };

  const handleStartNew = () => {
    setProfile(DEFAULT_PROFILE);
    setRepos(DEMO_REPOS);
    setSelectedRepoIds(DEFAULT_SELECTED_REPO_IDS);
    setTemplate('minimalist-dark');
    setActiveDeployment(null);
    setView('wizard');
    setStep(1);
  };

  const handleEditDeployment = (item: PublishedPortfolio, targetStep: WizardStep = 1) => {
    setProfile(item.profile);
    if (item.projects.length > 0) {
      const existingIds = new Set(repos.map((r) => r.id));
      const merged = [...repos];
      item.projects.forEach((p) => {
        if (!existingIds.has(p.id)) merged.push(p);
      });
      setRepos(merged);
      setSelectedRepoIds(item.projects.map((p) => p.id));
    }
    setTemplate(item.template);
    setActiveDeployment(item);
    setView('wizard');
    setStep(targetStep);
  };

  const handleAuthSuccess = (authUser: AuthUser, jwt: string) => {
    localStorage.setItem(STORAGE_KEYS.token, jwt);
    setToken(jwt);
    setUser(authUser);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.token);
    setToken(null);
    setUser(null);
  };

  if (view === 'live' && livePortfolio) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            position: 'sticky',
            top: 0,
            zIndex: 50,
            background: '#0f172a',
            color: '#e2e8f0',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            padding: '10px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="pg-btn-secondary"
              style={{
                padding: '6px 12px',
                fontSize: 12.5,
                background: 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.16)',
              }}
              onClick={() => {
                window.history.replaceState({}, '', window.location.pathname);
                setView('wizard');
              }}
            >
              <ArrowLeftIcon size={14} />
              Back to Studio
            </button>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#94a3b8' }}>
              Live Preview • {livePortfolio.liveUrl}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="pg-btn-secondary"
              style={{
                padding: '6px 12px',
                fontSize: 12.5,
                background: 'rgba(255,255,255,0.08)',
                color: '#ffffff',
                borderColor: 'rgba(255,255,255,0.16)',
              }}
              onClick={() =>
                setExportTarget({
                  profile: livePortfolio.profile,
                  projects: livePortfolio.projects,
                  template: livePortfolio.template,
                  slug: livePortfolio.slug,
                })
              }
            >
              <RepoCodeIcon size={13} />
              Export HTML
            </button>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <PortfolioRenderer
            profile={livePortfolio.profile}
            projects={livePortfolio.projects}
            template={livePortfolio.template}
          />
        </div>

        <SourceExportModal
          isOpen={Boolean(exportTarget)}
          profile={exportTarget?.profile || profile}
          projects={exportTarget?.projects || selectedProjects}
          template={exportTarget?.template || template}
          slug={exportTarget?.slug || 'portfolio'}
          onClose={() => setExportTarget(null)}
        />
      </div>
    );
  }

  return (
    <div className="pg-app-shell">
      <Navbar
        view={view}
        step={step}
        user={user}
        onSelectStep={(nextStep) => {
          setView('wizard');
          setStep(nextStep);
        }}
        onGoDashboard={() => setView('dashboard')}
        onStartNew={handleStartNew}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <main className="pg-main">
        {view === 'dashboard' ? (
          <DashboardView
            user={user}
            portfolios={deployments}
            backendOnline={backendOnline}
            onCreateNew={handleStartNew}
            onOpenLive={(item) => {
              setLivePortfolio(item);
              setView('live');
            }}
            onEditPortfolio={(item) => handleEditDeployment(item, 1)}
            onOpenExport={(item) =>
              setExportTarget({
                profile: item.profile,
                projects: item.projects,
                template: item.template,
                slug: item.slug,
              })
            }
          />
        ) : step === 1 ? (
          <Step1Profile
            profile={profile}
            onChangeProfile={setProfile}
            onReposLoaded={handleReposLoaded}
            onContinue={() => setStep(2)}
            onSkip={() => setStep(2)}
          />
        ) : step === 2 ? (
          <Step2Repositories
            profile={profile}
            repos={repos}
            selectedIds={selectedRepoIds}
            onToggleRepo={handleToggleRepo}
            onReposSync={handleReposLoaded}
            onBack={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        ) : step === 3 ? (
          <Step3Templates
            profile={profile}
            selectedProjects={selectedProjects}
            template={template}
            publishing={publishing}
            publishError={publishError}
            onSelectTemplate={setTemplate}
            onBack={() => setStep(2)}
            onPublish={() => void handlePublish()}
          />
        ) : (
          activeDeployment && (
            <Step4Published
              deployment={activeDeployment}
              onVisitLiveSite={() => {
                setLivePortfolio(activeDeployment);
                setView('live');
              }}
              onViewSourceCode={() =>
                setExportTarget({
                  profile: activeDeployment.profile,
                  projects: activeDeployment.projects,
                  template: activeDeployment.template,
                  slug: activeDeployment.slug,
                })
              }
              onReturnDashboard={() => setView('dashboard')}
              onChangeTheme={() => setStep(3)}
              onEditProfile={() => setStep(1)}
            />
          )
        )}
      </main>

      <Footer onOpenInfo={(topic) => setInfoTopic(topic)} />

      <AuthModal
        isOpen={authModalOpen}
        user={user}
        backendOnline={backendOnline}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onLogout={handleLogout}
      />

      <SourceExportModal
        isOpen={Boolean(exportTarget)}
        profile={exportTarget?.profile || profile}
        projects={exportTarget?.projects || selectedProjects}
        template={exportTarget?.template || template}
        slug={exportTarget?.slug || 'portfolio'}
        onClose={() => setExportTarget(null)}
      />

      <InfoModal topic={infoTopic} onClose={() => setInfoTopic(null)} />
    </div>
  );
}

export default App;
