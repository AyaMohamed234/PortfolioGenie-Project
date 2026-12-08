import type { ProfileFormState, RepoItem } from '../types/portfolio';

export const DEFAULT_PROFILE: ProfileFormState = {
  fullName: 'Alex Rivers',
  headline: 'Staff Systems Engineer & Open Source Contributor',
  bio: 'Crafting resilient distributed backends and zero-runtime web tooling. Core contributor to modern TypeScript primitives and high-throughput networking stacks.',
  coreStack: ['TypeScript', 'Rust', 'React', 'Go', 'PostgreSQL'],
  githubUsername: 'alexrivers',
  avatarUrl:
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
  email: 'alex@alexrivers.dev',
  website: 'https://alexrivers.dev',
  linkedin: 'https://linkedin.com/in/alexrivers',
  location: 'San Francisco, CA',
  availabilityLabel: 'Available for select advisory & staff roles',
  targetRole: 'Staff Systems Engineer',
};

export const DEMO_REPOS: RepoItem[] = [
  {
    id: 101,
    name: 'turbocache-engine',
    description:
      'High-performance distributed caching proxy built in Rust with zero-allocation serialization and lock-free thread pools.',
    htmlUrl: 'https://github.com/alexrivers/turbocache-engine',
    liveUrl: 'https://turbocache.dev',
    language: 'Rust',
    stars: 1420,
    forks: 128,
    updatedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    topics: ['rust', 'distributed-systems', 'caching', 'v2.4.0'],
    score: 98,
  },
  {
    id: 102,
    name: 'nexus-ui-primitives',
    description:
      'Accessible, unstyled UI component primitives for modern React & Next.js applications with automated WAI-ARIA adherence.',
    htmlUrl: 'https://github.com/alexrivers/nexus-ui-primitives',
    liveUrl: 'https://nexus-ui.dev',
    language: 'TypeScript',
    stars: 894,
    forks: 64,
    updatedAt: new Date(Date.now() - 4 * 86400_000).toISOString(),
    topics: ['typescript', 'react', 'a11y', 'npm active'],
    score: 94,
  },
  {
    id: 103,
    name: 'py-distributed-flow',
    description:
      'Async event-driven microservice orchestration pipeline with native OpenTelemetry instrumentation and Jaeger tracing.',
    htmlUrl: 'https://github.com/alexrivers/py-distributed-flow',
    language: 'Python',
    stars: 640,
    forks: 52,
    updatedAt: new Date(Date.now() - 7 * 86400_000).toISOString(),
    topics: ['python', 'opentelemetry', 'microservices'],
    score: 89,
  },
  {
    id: 104,
    name: 'hyper-vector-db',
    description:
      'Lightweight in-memory vector similarity search engine implemented in Go and compiled to WebAssembly for edge workers.',
    htmlUrl: 'https://github.com/alexrivers/hyper-vector-db',
    language: 'Go',
    stars: 512,
    forks: 38,
    updatedAt: new Date(Date.now() - 14 * 86400_000).toISOString(),
    topics: ['go', 'vector-db', 'wasm'],
    score: 86,
  },
  {
    id: 105,
    name: 'dotfiles-macos',
    description:
      'Personal Neovim, Tmux, and Fish shell configuration with automated symlinking scripts and brew bundle manifests.',
    htmlUrl: 'https://github.com/alexrivers/dotfiles-macos',
    language: 'Shell',
    stars: 86,
    forks: 14,
    updatedAt: new Date(Date.now() - 21 * 86400_000).toISOString(),
    topics: ['neovim', 'tmux', 'dotfiles'],
    score: 64,
  },
  {
    id: 106,
    name: 'deno-rate-limiter',
    description:
      'Token bucket and sliding window rate limiting middleware for Deno runtime, Oak, and native HTTP web servers.',
    htmlUrl: 'https://github.com/alexrivers/deno-rate-limiter',
    language: 'TypeScript',
    stars: 142,
    forks: 19,
    updatedAt: new Date(Date.now() - 30 * 86400_000).toISOString(),
    topics: ['deno', 'rate-limiting', 'typescript'],
    score: 76,
  },
];

export const DEFAULT_SELECTED_REPO_IDS = [101, 102, 103, 104];

export const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3b82f6',
  JavaScript: '#eab308',
  Rust: '#ea580c',
  Python: '#f59e0b',
  Go: '#06b6d4',
  Shell: '#94a3b8',
  Java: '#ef4444',
  'C++': '#ec4899',
  CSS: '#6366f1',
  HTML: '#f97316',
};

export function getLanguageColor(language: string): string {
  return LANGUAGE_COLORS[language] || '#64748b';
}

export function formatRelativeAge(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return 'Updated recently';
  const days = Math.floor(diffMs / 86400_000);
  if (days <= 0) return 'Updated today';
  if (days === 1) return 'Updated 1d ago';
  if (days < 7) return `Updated ${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `Updated ${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `Updated ${Math.max(1, months)}mo ago`;
}
