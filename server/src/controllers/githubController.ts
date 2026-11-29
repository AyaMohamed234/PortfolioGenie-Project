import { Request, Response, NextFunction } from 'express';
import { githubService } from '../services/githubService.js';
import { analyzerService } from '../services/analyzerService.js';

export const analyzeGitHubUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username } = req.params;
    if (!username) {
      res.status(400).json({ success: false, message: 'Username parameter is required.' });
      return;
    }

    const profile = await githubService.getUserProfile(username);
    const repos = await githubService.getUserRepositories(username);
    const analysis = analyzerService.analyzeProfile(profile, repos);

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    next(error);
  }
};

export const getRepositories = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username } = req.params;
    if (!username) {
      res.status(400).json({ success: false, message: 'Username parameter is required.' });
      return;
    }

    const repos = await githubService.getUserRepositories(username);
    res.status(200).json({
      success: true,
      data: repos,
    });
  } catch (error) {
    next(error);
  }
};
