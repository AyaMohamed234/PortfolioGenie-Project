import { Router } from 'express';
import { generateContentFromGitHub } from '../controllers/aiController.js';

const router = Router();

router.post('/generate-content', generateContentFromGitHub);

export default router;
