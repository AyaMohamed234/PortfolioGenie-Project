import type {
  AiGeneratedContent,
  AuthUser,
  BackendPortfolioRecord,
  GitHubAnalysisResponse,
  GitHubApiRepo,
  RepoItem,
} from '../types/portfolio';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok) {
    throw new Error(payload?.message || `Request failed (${response.status})`);
  }
  if (!payload || payload.success === false) {
    throw new Error(payload?.message || 'Unexpected API response');
  }
  return payload.data;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

export async function analyzeGitHubUser(username: string): Promise<GitHubAnalysisResponse> {
  return requestJson<GitHubAnalysisResponse>(
    `/github/analyze/${encodeURIComponent(username.trim())}`
  );
}

export async function fetchGitHubRepos(username: string): Promise<RepoItem[]> {
  const rawRepos = await requestJson<GitHubApiRepo[]>(
    `/github/repos/${encodeURIComponent(username.trim())}`
  );
  return rawRepos
    .filter((r) => !r.fork)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      description:
        repo.description ||
        `Open source ${repo.language || 'software'} repository maintained on GitHub.`,
      htmlUrl: repo.html_url,
      liveUrl: repo.homepage || undefined,
      language: repo.language || 'Code',
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.pushed_at || repo.updated_at,
      topics: repo.topics || [],
    }));
}

export async function generateAiContent(username: string): Promise<{
  analysis: GitHubAnalysisResponse;
  aiContent: AiGeneratedContent;
}> {
  return requestJson<{ analysis: GitHubAnalysisResponse; aiContent: AiGeneratedContent }>(
    '/ai/generate-content',
    {
      method: 'POST',
      body: JSON.stringify({ username: username.trim() }),
    }
  );
}

export async function generatePortfolioOnServer(
  username: string,
  token?: string | null
): Promise<BackendPortfolioRecord> {
  return requestJson<BackendPortfolioRecord>('/portfolios/generate', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify({ username: username.trim() }),
  });
}

export async function updatePortfolioOnServer(
  slug: string,
  updates: Partial<BackendPortfolioRecord>,
  token?: string | null
): Promise<BackendPortfolioRecord> {
  return requestJson<BackendPortfolioRecord>(`/portfolios/${encodeURIComponent(slug)}`, {
    method: 'PUT',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: JSON.stringify(updates),
  });
}

export async function getPortfolioBySlug(slug: string): Promise<BackendPortfolioRecord> {
  return requestJson<BackendPortfolioRecord>(`/portfolios/${encodeURIComponent(slug)}`);
}

export async function getMyPortfolios(token: string): Promise<BackendPortfolioRecord[]> {
  return requestJson<BackendPortfolioRecord[]>('/portfolios/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: AuthUser; token: string }> {
  return requestJson<{ user: AuthUser; token: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
  githubUsername?: string;
}): Promise<{ user: AuthUser; token: string }> {
  return requestJson<{ user: AuthUser; token: string }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchCurrentUser(token: string): Promise<{ user: AuthUser }> {
  return requestJson<{ user: AuthUser }>('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
}
