import { GitHubUserProfile, GitHubRepository, LanguageStat, AnalyzedProject, GitHubAnalysisResult } from '../types/github.js';

export class AnalyzerService {
  public analyzeProfile(
    profile: GitHubUserProfile,
    repos: GitHubRepository[]
  ): GitHubAnalysisResult {
    // Filter out forks for project highlights unless user has only forks
    const ownRepos = repos.filter((r) => !r.fork);
    const targetRepos = ownRepos.length > 0 ? ownRepos : repos;

    const languageStats = this.calculateLanguageStats(targetRepos);
    const detectedRole = this.detectDeveloperRole(languageStats, targetRepos);
    const scoredProjects = this.scoreAndRankProjects(targetRepos);
    const juniorHighlights = this.generateJuniorHighlights(profile, targetRepos, languageStats);

    const totalStars = targetRepos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
    const totalForks = targetRepos.reduce((acc, r) => acc + (r.forks_count || 0), 0);

    return {
      profile: {
        username: profile.login,
        fullName: profile.name || profile.login,
        avatarUrl: profile.avatar_url,
        bio: profile.bio || 'Passionate Junior Developer building impactful web applications.',
        location: profile.location || undefined,
        blog: profile.blog || undefined,
        email: profile.email || undefined,
        followers: profile.followers,
        publicRepos: profile.public_repos,
      },
      stats: {
        totalStars,
        totalForks,
        topLanguages: languageStats.slice(0, 5),
        detectedRole,
        juniorHighlights,
      },
      recommendedProjects: scoredProjects.slice(0, 6),
    };
  }

  private calculateLanguageStats(repos: GitHubRepository[]): LanguageStat[] {
    const counts: Record<string, number> = {};
    let total = 0;

    for (const repo of repos) {
      if (repo.language) {
        counts[repo.language] = (counts[repo.language] || 0) + 1;
        total += 1;
      }
    }

    if (total === 0) return [];

    return Object.entries(counts)
      .map(([language, count]) => ({
        language,
        count,
        percentage: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }

  private detectDeveloperRole(languages: LanguageStat[], repos: GitHubRepository[]): string {
    const langNames = languages.map((l) => l.language.toLowerCase());
    const allTopics = repos.flatMap((r) => r.topics || []).map((t) => t.toLowerCase());

    const hasFrontend =
      langNames.some((l) => ['typescript', 'javascript', 'html', 'css', 'vue'].includes(l)) ||
      allTopics.some((t) => ['react', 'nextjs', 'vue', 'tailwind', 'frontend'].includes(t));

    const hasBackend =
      langNames.some((l) => ['python', 'java', 'c#', 'go', 'php', 'rust'].includes(l)) ||
      allTopics.some((t) => ['nodejs', 'express', 'nest', 'django', 'fastapi', 'spring', 'backend'].includes(t));

    if (hasFrontend && hasBackend) return 'Full-Stack Developer';
    if (hasFrontend) return 'Frontend Developer';
    if (hasBackend) return 'Backend Developer';
    if (langNames.includes('dart') || langNames.includes('kotlin') || langNames.includes('swift')) return 'Mobile App Developer';
    if (langNames.includes('python') && allTopics.some((t) => ['ai', 'ml', 'data-science', 'deep-learning'].includes(t))) return 'AI / Machine Learning Engineer';

    return 'Junior Software Engineer';
  }

  private scoreAndRankProjects(repos: GitHubRepository[]): AnalyzedProject[] {
    return repos
      .map((repo) => {
        let score = 0;

        // Scoring rules to highlight the best junior developer work
        if (repo.stargazers_count > 0) score += repo.stargazers_count * 5;
        if (repo.forks_count > 0) score += repo.forks_count * 4;
        if (repo.homepage) score += 15; // Deployed demo is huge for junior developers!
        if (repo.description && repo.description.length > 20) score += 10;
        if (repo.topics && repo.topics.length > 0) score += repo.topics.length * 2;
        if (repo.size > 100) score += 5; // Has reasonable codebase

        // Recency bonus
        const updatedDaysAgo = (Date.now() - new Date(repo.pushed_at || repo.updated_at).getTime()) / (1000 * 3600 * 24);
        if (updatedDaysAgo < 30) score += 10;
        else if (updatedDaysAgo < 90) score += 5;

        const displayName = repo.name
          .replace(/[-_]/g, ' ')
          .replace(/\b\w/g, (char) => char.toUpperCase());

        const techStack = [
          repo.language,
          ...(repo.topics || []),
        ].filter(Boolean) as string[];

        // Generate baseline bullet points
        const bulletPoints: string[] = [
          `Engineered an interactive application leveraging ${repo.language || 'modern technologies'}.`,
          repo.homepage ? `Deployed live production build accessible to users.` : `Structured with maintainable modular code and GitHub version control.`,
          `Designed clean architecture and responsive user experience.`,
        ];

        return {
          id: repo.id,
          name: repo.name,
          displayName,
          description: repo.description || `A modern ${repo.language || 'software'} project designed to solve real-world problems.`,
          githubUrl: repo.html_url,
          liveUrl: repo.homepage || undefined,
          primaryLanguage: repo.language || 'Code',
          languages: repo.language ? [repo.language] : [],
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          score,
          isFeatured: score >= 20,
          bulletPoints,
          techStack: Array.from(new Set(techStack)),
        };
      })
      .sort((a, b) => b.score - a.score);
  }

  private generateJuniorHighlights(
    profile: GitHubUserProfile,
    repos: GitHubRepository[],
    languages: LanguageStat[]
  ): string[] {
    const highlights: string[] = [];

    if (repos.length >= 5) {
      highlights.push(`Built and published ${repos.length}+ open-source repositories.`);
    }

    const deployedCount = repos.filter((r) => !!r.homepage).length;
    if (deployedCount > 0) {
      highlights.push(`${deployedCount} live deployed projects ready for review.`);
    }

    if (languages.length > 0) {
      const topLang = languages[0].language;
      highlights.push(`Specialized focus in ${topLang} (${languages[0].percentage}% of repositories).`);
    }

    if (profile.followers > 0) {
      highlights.push(`Connected with ${profile.followers} developers across GitHub community.`);
    }

    highlights.push('Demonstrates consistent git commit discipline and clean modular structuring.');

    return highlights;
  }
}

export const analyzerService = new AnalyzerService();
