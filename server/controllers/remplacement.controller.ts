import { Response } from 'express';
import { RemplacementService } from '../services/remplacement.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class RemplacementController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const list = RemplacementService.getAll();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static recommander(req: AuthenticatedRequest, res: Response) {
    try {
      const { enseignantAbsentId } = req.body;
      const suggestions = RemplacementService.suggest(enseignantAbsentId);
      res.json(suggestions);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static create(req: AuthenticatedRequest, res: Response) {
    try {
      const { enseignant_absent_id, remplacant_id, matiere, date } = req.body;
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const remp = RemplacementService.create(enseignant_absent_id, remplacant_id, matiere, date, operatorUsername, operatorRole);
      res.status(201).json(remp);
    } catch (e: any) {
      res.status(404).json({ error: e.message });
    }
  }

  static updateStatut(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { statut } = req.body; // 'VALIDE' | 'REFUSE'
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const updated = RemplacementService.updateStatut(id, statut, operatorUsername, operatorRole);
      res.json(updated);
    } catch (e: any) {
      res.status(404).json({ error: e.message });
    }
  }
}
