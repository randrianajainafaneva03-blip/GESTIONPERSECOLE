import { Response } from 'express';
import { PersonnelService } from '../services/personnel.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class PersonnelController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const list = PersonnelService.getAll();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static getById(req: AuthenticatedRequest, res: Response) {
    try {
      const p = PersonnelService.getById(req.params.id);
      if (!p) {
        return res.status(404).json({ error: 'Personnel introuvable.' });
      }
      res.json(p);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static create(req: AuthenticatedRequest, res: Response) {
    try {
      const data = req.body;
      if (!data.nom || !data.prenom || !data.matricule || !data.email) {
        return res.status(400).json({ error: 'Les champs Nom, Prénom, Matricule et Email sont obligatoires.' });
      }

      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const copy = PersonnelService.create(data, operatorUsername, operatorRole);
      if (!copy) {
        return res.status(400).json({ error: `Le matricule '${data.matricule}' est déjà attribué.` });
      }

      res.status(201).json(copy);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static update(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const data = req.body;
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const updated = PersonnelService.update(id, data, operatorUsername, operatorRole);
      if (!updated) {
        return res.status(404).json({ error: 'Personnel introuvable.' });
      }

      res.json(updated);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }

  static delete(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const success = PersonnelService.delete(id, operatorUsername, operatorRole);
      if (!success) {
        return res.status(404).json({ error: 'Personnel introuvable.' });
      }

      res.json({ success: true, message: 'Personnel supprimé avec succès.' });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
