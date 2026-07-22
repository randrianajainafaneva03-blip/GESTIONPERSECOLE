import { Router } from 'express';
import { CongeController } from '../controllers/conge.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, CongeController.getAll);
router.post('/', authenticateToken, CongeController.create);
router.put('/:id/statut', authenticateToken, requireRole(['ADMIN', 'PROVISEUR']), CongeController.updateStatut);
router.get('/solde/:personnelId', authenticateToken, CongeController.getSolde);

export default router;
