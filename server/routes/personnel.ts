import { Router } from 'express';
import { PersonnelController } from '../controllers/personnel.controller';
import { authenticateToken, requireRole } from '../middlewares/auth';

const router = Router();

router.get('/', authenticateToken, PersonnelController.getAll);
router.get('/:id', authenticateToken, PersonnelController.getById);
router.post('/', authenticateToken, requireRole(['ADMIN']), PersonnelController.create);
router.put('/:id', authenticateToken, requireRole(['ADMIN']), PersonnelController.update);
router.delete('/:id', authenticateToken, requireRole(['ADMIN']), PersonnelController.delete);

export default router;
