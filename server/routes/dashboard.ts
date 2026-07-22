import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/stats', authenticateToken, DashboardController.getStats);

export default router;
