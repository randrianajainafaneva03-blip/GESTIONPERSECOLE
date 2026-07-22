import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, NotificationController.get);
router.post('/:id/lire', authenticateToken, NotificationController.lire);
router.post('/lire-tout', authenticateToken, NotificationController.lireTout);

export default router;
