import { Router } from 'express';
import { analyzeGitHubUser, getRepositories } from '../controllers/githubController.js';

const router = Router();

router.get('/analyze/:username', analyzeGitHubUser);
router.get('/repos/:username', getRepositories);

export default router;
