import mongoose, { Schema, Document } from 'mongoose';
import { IPortfolio } from '../types/portfolio.js';

export interface IPortfolioDocument extends Omit<IPortfolio, 'id'>, Document {}

const ProjectSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    githubUrl: { type: String, required: true },
    liveUrl: { type: String },
    technologies: [{ type: String }],
    keyFeatures: [{ type: String }],
    featured: { type: Boolean, default: false },
  },
  { _id: false }
);

const PortfolioSchema = new Schema<IPortfolioDocument>(
  {
    userId: { type: String },
    slug: { type: String, required: true, unique: true, index: true },
    isPublished: { type: Boolean, default: true },
    personalInfo: {
      fullName: { type: String, required: true },
      headline: { type: String, required: true },
      bio: { type: String, required: true },
      avatarUrl: { type: String, default: '' },
      location: { type: String },
      targetRole: { type: String, required: true },
    },
    socials: {
      github: { type: String },
      linkedin: { type: String },
      twitter: { type: String },
      email: { type: String },
      website: { type: String },
    },
    skills: {
      core: [{ type: String }],
      tools: [{ type: String }],
      learning: [{ type: String }],
    },
    projects: [ProjectSchema],
    theme: {
      template: {
        type: String,
        enum: ['modern', 'minimal', 'developer-terminal', 'creative'],
        default: 'modern',
      },
      primaryColor: { type: String, default: '#3B82F6' },
      font: { type: String, default: 'Inter' },
    },
  },
  {
    timestamps: true,
  }
);

export const Portfolio = mongoose.model<IPortfolioDocument>('Portfolio', PortfolioSchema);
