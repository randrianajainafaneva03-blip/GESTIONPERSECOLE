import { Router } from 'express';
import { RapportsController } from '../controllers/rapports.controller';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.get('/excel/presences', authenticateToken, RapportsController.excelPresences);
router.get('/excel/absences', authenticateToken, RapportsController.excelAbsences);
router.get('/excel/conges', authenticateToken, RapportsController.excelConges);

export default router;
