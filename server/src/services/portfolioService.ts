import { Portfolio, IPortfolioDocument } from '../models/Portfolio.js';
import { IPortfolio } from '../types/portfolio.js';
import { githubService } from './githubService.js';
import { analyzerService } from './analyzerService.js';
import { aiService } from './aiService.js';

// In-memory store fallback when MongoDB is not connected
const memoryStore = new Map<string, IPortfolio>();

export class PortfolioService {
  public async generateFromGitHub(username: string, userId?: string): Promise<IPortfolio> {
    const profile = await githubService.getUserProfile(username);
    const repos = await githubService.getUserRepositories(username);
    const analysis = analyzerService.analyzeProfile(profile, repos);
    const aiContent = await aiService.generatePortfolioContent(analysis);

    const slug = `${username.toLowerCase()}-${Math.random().toString(36).substring(2, 7)}`;

    const portfolioData: IPortfolio = {
      userId,
      slug,
      isPublished: true,
      personalInfo: {
        fullName: profile.name || username,
        headline: aiContent.headline,
        bio: aiContent.shortBio,
        avatarUrl: profile.avatar_url,
        location: profile.location || undefined,
        targetRole: aiContent.targetRole,
      },
      socials: {
        github: `https://github.com/${username}`,
        email: profile.email || undefined,
        website: profile.blog || undefined,
      },
      skills: aiContent.skills,
      projects: aiContent.enhancedProjects,
      theme: {
        template: 'modern',
        primaryColor: '#3B82F6',
        font: 'Inter',
      },
    };

    return await this.savePortfolio(portfolioData);
  }

  public async savePortfolio(data: IPortfolio): Promise<IPortfolio> {
    try {
      const doc = new Portfolio(data);
      const saved = await doc.save();
      const obj = saved.toObject();
      return { ...obj, id: saved._id.toString() } as unknown as IPortfolio;
    } catch {
      // Fallback to memory store if Mongo is not running
      const id = 'mem_' + Date.now();
      const savedData = { ...data, id, createdAt: new Date(), updatedAt: new Date() };
      memoryStore.set(savedData.slug, savedData);
      return savedData;
    }
  }

  public async getBySlug(slug: string): Promise<IPortfolio | null> {
    try {
      const doc = await Portfolio.findOne({ slug });
      if (doc) {
        const obj = doc.toObject();
        return { ...obj, id: doc._id.toString() } as unknown as IPortfolio;
      }
    } catch {
      // Fallback
    }
    return memoryStore.get(slug) || null;
  }

  public async getById(id: string): Promise<IPortfolio | null> {
    try {
      const doc = await Portfolio.findById(id);
      if (doc) {
        const obj = doc.toObject();
        return { ...obj, id: doc._id.toString() } as unknown as IPortfolio;
      }
    } catch {
      // Fallback
    }
    for (const item of memoryStore.values()) {
      if (item.id === id) return item;
    }
    return null;
  }

  public async updatePortfolio(slug: string, updates: Partial<IPortfolio>): Promise<IPortfolio | null> {
    try {
      const doc = await Portfolio.findOneAndUpdate(
        { slug },
        { $set: updates },
        { new: true, runValidators: true }
      );
      if (doc) {
        const obj = doc.toObject();
        return { ...obj, id: doc._id.toString() } as unknown as IPortfolio;
      }
    } catch {
      // Fallback
    }

    const existing = memoryStore.get(slug);
    if (!existing) return null;

    const merged = { ...existing, ...updates, updatedAt: new Date() };
    memoryStore.set(slug, merged);
    return merged;
  }

  public async listByUser(userId: string): Promise<IPortfolio[]> {
    try {
      const docs = await Portfolio.find({ userId }).sort({ updatedAt: -1 });
      if (docs.length > 0) {
        return docs.map((d) => ({ ...d.toObject(), id: d._id.toString() })) as unknown as IPortfolio[];
      }
    } catch {
      // Fallback
    }

    const list: IPortfolio[] = [];
    for (const item of memoryStore.values()) {
      if (item.userId === userId) list.push(item);
    }
    return list;
  }
}

export const portfolioService = new PortfolioService();
