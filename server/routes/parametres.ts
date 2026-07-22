import { Router } from 'express';
import { ParametresController } from '../controllers/parametres.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, ParametresController.get);
router.post('/', authenticateToken, requireRole(['ADMIN']), ParametresController.update);
router.post('/backup', authenticateToken, requireRole(['ADMIN']), ParametresController.backup);

export default router;
