import { Request, Response, NextFunction } from 'express';
import { aiService } from '../services/aiService.js';
import { analyzerService } from '../services/analyzerService.js';
import { githubService } from '../services/githubService.js';

export const generateContentFromGitHub = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username } = req.body;
    if (!username) {
      res.status(400).json({ success: false, message: 'Username is required.' });
      return;
    }

    const profile = await githubService.getUserProfile(username);
    const repos = await githubService.getUserRepositories(username);
    const analysis = analyzerService.analyzeProfile(profile, repos);
    const aiContent = await aiService.generatePortfolioContent(analysis);

    res.status(200).json({
      success: true,
      data: {
        analysis,
        aiContent,
      },
    });
  } catch (error) {
    next(error);
  }
};
