import { Router } from 'express';
import { ActiviteController } from '../controllers/activite.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, requireRole(['ADMIN', 'PROVISEUR', 'SURVEILLANT']), ActiviteController.getAll);

export default router;
