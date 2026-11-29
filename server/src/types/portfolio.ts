export interface PortfolioProject {
  title: string;
  description: string;
  githubUrl: string;
  liveUrl?: string;
  technologies: string[];
  keyFeatures: string[];
  featured: boolean;
}

export interface PortfolioSocials {
  github?: string;
  linkedin?: string;
  twitter?: string;
  email?: string;
  website?: string;
}

export interface PortfolioTheme {
  template: 'modern' | 'minimal' | 'developer-terminal' | 'creative';
  primaryColor: string;
  font: string;
}

export interface IPortfolio {
  id?: string;
  userId?: string;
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
  socials: PortfolioSocials;
  skills: {
    core: string[];
    tools: string[];
    learning: string[];
  };
  projects: PortfolioProject[];
  theme: PortfolioTheme;
  createdAt?: Date;
  updatedAt?: Date;
}
