import { Response } from 'express';
import { AbsenceService } from '../services/absence.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class AbsenceController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const list = AbsenceService.getAll();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static create(req: AuthenticatedRequest, res: Response) {
    try {
      const { personnelId, date_debut, date_fin, motif, justification_url } = req.body;
      const targetId = personnelId || req.user?.personnelId;

      if (!targetId) {
        return res.status(400).json({ error: 'Membre du personnel absent requis.' });
      }

      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ENSEIGNANT';

      const abs = AbsenceService.create(targetId, date_debut, date_fin, motif, justification_url, operatorUsername, operatorRole);
      res.status(201).json(abs);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static updateStatut(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { statut } = req.body; // 'JUSTIFIE' | 'REFUSE'
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const updated = AbsenceService.updateStatut(id, statut, operatorUsername, operatorRole);
      res.json(updated);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }
}
