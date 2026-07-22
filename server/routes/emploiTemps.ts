import { Router } from 'express';
import { EmploiTempsController } from '../controllers/emploiTemps.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, EmploiTempsController.getAll);
router.post('/', authenticateToken, requireRole(['ADMIN', 'PROVISEUR', 'SURVEILLANT']), EmploiTempsController.create);
router.delete('/:id', authenticateToken, requireRole(['ADMIN', 'PROVISEUR', 'SURVEILLANT']), EmploiTempsController.delete);

export default router;
