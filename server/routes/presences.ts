import { Router } from 'express';
import { PresenceController } from '../controllers/presence.controller';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, PresenceController.getAll);
router.post('/pointer', authenticateToken, PresenceController.pointer);
router.get('/aujourdhui/:personnelId', authenticateToken, PresenceController.getToday);

export default router;
