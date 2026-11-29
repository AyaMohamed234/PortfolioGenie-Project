import { Router } from 'express';
import { z } from 'zod';
import {
  generatePortfolio,
  getPortfolioBySlug,
  updatePortfolio,
  getMyPortfolios,
} from '../controllers/portfolioController.js';
import { optionalAuth, authenticateToken } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const generateSchema = z.object({
  username: z.string().min(1, 'GitHub username is required'),
});

router.post('/generate', optionalAuth, validateRequest(generateSchema), generatePortfolio);
router.get('/me', authenticateToken, getMyPortfolios);
router.get('/:slug', getPortfolioBySlug);
router.put('/:slug', optionalAuth, updatePortfolio);

export default router;
