import { Response } from 'express';
import { CongeService } from '../services/conge.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class CongeController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const list = CongeService.getAll();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static create(req: AuthenticatedRequest, res: Response) {
    try {
      const { personnelId, date_debut, date_fin, type, motif } = req.body;
      const targetId = personnelId || req.user?.personnelId;

      if (!targetId) {
        return res.status(400).json({ error: 'Membre du personnel requérant requis.' });
      }

      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ENSEIGNANT';

      const conge = CongeService.create(targetId, date_debut, date_fin, type, motif, operatorUsername, operatorRole);
      res.status(201).json(conge);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static updateStatut(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { statut } = req.body; // 'APPROUVE' | 'REFUSE'
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const updated = CongeService.updateStatut(id, statut, operatorUsername, operatorRole);
      res.json(updated);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static getSolde(req: AuthenticatedRequest, res: Response) {
    try {
      const { personnelId } = req.params;
      const soldeInfo = CongeService.getSolde(personnelId);
      res.json(soldeInfo);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
