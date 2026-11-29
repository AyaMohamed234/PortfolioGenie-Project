export interface GitHubUserProfile {
  login: string;
  id: number;
  avatar_url: string;
  name: string | null;
  company: string | null;
  blog: string | null;
  location: string | null;
  email: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  fork: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  size: number;
  stargazers_count: number;
  watchers_count: number;
  language: string | null;
  forks_count: number;
  open_issues_count: number;
  topics: string[];
}

export interface LanguageStat {
  language: string;
  count: number;
  percentage: number;
}

export interface AnalyzedProject {
  id: number;
  name: string;
  displayName: string;
  description: string;
  githubUrl: string;
  liveUrl?: string;
  primaryLanguage: string;
  languages: string[];
  stars: number;
  forks: number;
  score: number;
  isFeatured: boolean;
  bulletPoints: string[];
  techStack: string[];
}

export interface GitHubAnalysisResult {
  profile: {
    username: string;
    fullName: string;
    avatarUrl: string;
    bio: string;
    location?: string;
    blog?: string;
    email?: string;
    followers: number;
    publicRepos: number;
  };
  stats: {
    totalStars: number;
    totalForks: number;
    topLanguages: LanguageStat[];
    detectedRole: string; // e.g. "Frontend Developer", "Backend Developer", "Fullstack Developer"
    juniorHighlights: string[];
  };
  recommendedProjects: AnalyzedProject[];
}
