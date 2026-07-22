import { Response } from 'express';
import { EmploiTempsService } from '../services/emploiTemps.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class EmploiTempsController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const list = EmploiTempsService.getAll();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static create(req: AuthenticatedRequest, res: Response) {
    try {
      const data = req.body;
      if (!data.personnelId || !data.jour || !data.heure_debut || !data.heure_fin || !data.salle) {
        return res.status(400).json({ error: 'Tous les attributs de planification sont obligatoires (Enseignant, Jour, Heures, Classe et Salle).' });
      }

      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const slot = EmploiTempsService.create(data, operatorUsername, operatorRole);
      res.status(201).json(slot);
    } catch (e: any) {
      if (e.message.includes('Conflit')) {
        return res.status(409).json({ error: e.message });
      }
      res.status(400).json({ error: e.message });
    }
  }

  static delete(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      EmploiTempsService.delete(id, operatorUsername, operatorRole);
      res.json({ success: true, message: 'Créneau supprimé avec succès.' });
    } catch (e: any) {
      res.status(404).json({ error: e.message });
    }
  }
}
