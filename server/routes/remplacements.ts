import { Router } from 'express';
import { RemplacementController } from '../controllers/remplacement.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, RemplacementController.getAll);
router.post('/recommander', authenticateToken, RemplacementController.recommander);
router.post('/', authenticateToken, requireRole(['ADMIN', 'PROVISEUR', 'SURVEILLANT']), RemplacementController.create);
router.put('/:id/statut', authenticateToken, requireRole(['ADMIN', 'PROVISEUR']), RemplacementController.updateStatut);

export default router;
