import { Request, Response, NextFunction } from 'express';
import { portfolioService } from '../services/portfolioService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export const generatePortfolio = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username } = req.body;
    if (!username) {
      res.status(400).json({ success: false, message: 'GitHub username is required.' });
      return;
    }

    const userId = req.user?.id;
    const portfolio = await portfolioService.generateFromGitHub(username, userId);

    res.status(201).json({
      success: true,
      message: 'Portfolio generated successfully',
      data: portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const getPortfolioBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    const portfolio = await portfolioService.getBySlug(slug);

    if (!portfolio) {
      res.status(404).json({ success: false, message: 'Portfolio not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      data: portfolio,
    });
  } catch (error) {
    next(error);
  }
};

export const updatePortfolio = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { slug } = req.params;
    const updates = req.body;

    const updated = await portfolioService.updatePortfolio(slug, updates);
    if (!updated) {
      res.status(404).json({ success: false, message: 'Portfolio not found to update.' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Portfolio updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyPortfolios = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const list = await portfolioService.listByUser(req.user.id);
    res.status(200).json({
      success: true,
      data: list,
    });
  } catch (error) {
    next(error);
  }
};
