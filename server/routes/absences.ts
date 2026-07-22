import { Router } from 'express';
import { AbsenceController } from '../controllers/absence.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, AbsenceController.getAll);
router.post('/', authenticateToken, AbsenceController.create);
router.put('/:id/statut', authenticateToken, requireRole(['ADMIN', 'PROVISEUR', 'SURVEILLANT']), AbsenceController.updateStatut);

export default router;
