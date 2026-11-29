import { Router } from 'express';
import authRoutes from './authRoutes.js';
import githubRoutes from './githubRoutes.js';
import aiRoutes from './aiRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/github', githubRoutes);
apiRouter.use('/ai', aiRoutes);
apiRouter.use('/portfolios', portfolioRoutes);

export default apiRouter;
