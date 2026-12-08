export type WizardStep = 1 | 2 | 3 | 4;
export type AppView = 'wizard' | 'dashboard' | 'live';
export type TemplateId = 'minimalist-dark' | 'modern-creative';
export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

export interface ProfileFormState {
  fullName: string;
  headline: string;
  bio: string;
  coreStack: string[];
  githubUsername: string;
  avatarUrl: string;
  email: string;
  website: string;
  linkedin: string;
  location: string;
  availabilityLabel: string;
  targetRole: string;
}

export interface RepoItem {
  id: number;
  name: string;
  description: string;
  htmlUrl: string;
  liveUrl?: string;
  language: string;
  stars: number;
  forks: number;
  updatedAt: string;
  topics: string[];
  bulletPoints?: string[];
  score?: number;
}

export interface PublishedPortfolio {
  id: string;
  slug: string;
  liveUrl: string;
  sourceRepoUrl: string;
  template: TemplateId;
  publishedAt: string;
  profile: ProfileFormState;
  projects: RepoItem[];
  backendSynced: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  githubUsername?: string;
}

export interface GitHubApiRepo {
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
  stargazers_count: number;
  language: string | null;
  forks_count: number;
  topics: string[];
}

export interface GitHubAnalysisResponse {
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
    topLanguages: { language: string; count: number; percentage: number }[];
    detectedRole: string;
    juniorHighlights: string[];
  };
  recommendedProjects: {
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
  }[];
}

export interface AiGeneratedContent {
  headline: string;
  shortBio: string;
  targetRole: string;
  skills: {
    core: string[];
    tools: string[];
    learning: string[];
  };
  enhancedProjects: {
    title: string;
    description: string;
    githubUrl: string;
    liveUrl?: string;
    technologies: string[];
    keyFeatures: string[];
    featured: boolean;
  }[];
}

export interface BackendPortfolioRecord {
  id?: string;
  slug: string;
  isPublished: boolean;
  personalInfo: {
    fullName: string;
    headline: string;
    bio: string;
    avatarUrl: string;
    location?: string;
    targetRole: string;
  };
  socials: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
    website?: string;
  };
  skills: {
    core: string[];
    tools: string[];
    learning: string[];
  };
  projects: {
    title: string;
    description: string;
    githubUrl: string;
    liveUrl?: string;
    technologies: string[];
    keyFeatures: string[];
    featured: boolean;
  }[];
  theme: {
    template: string;
    primaryColor: string;
    font: string;
  };
  createdAt?: string;
  updatedAt?: string;
}
