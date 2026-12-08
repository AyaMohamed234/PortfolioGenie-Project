export interface LanguageStat {
  language: string
  count: number
  percentage: number
}

export interface Project {
  id: number
  displayName: string
  description: string
  githubUrl: string
  liveUrl?: string
  primaryLanguage: string
  stars: number
  forks: number
  techStack: string[]
}

export interface ScanResult {
  analysis: {
    profile: {
      username: string
      fullName: string
      avatarUrl: string
      bio: string
      followers: number
      publicRepos: number
    }
    stats: {
      totalStars: number
      totalForks: number
      topLanguages: LanguageStat[]
      detectedRole: string
      juniorHighlights: string[]
    }
    recommendedProjects: Project[]
  }
  aiContent: {
    headline: string
    shortBio: string
    detailedBio: string
    targetRole: string
    skills: {
      core: string[]
      tools: string[]
      learning: string[]
    }
  }
}