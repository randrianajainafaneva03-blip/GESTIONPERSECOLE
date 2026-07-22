import { Response } from 'express';
import { ParametresService } from '../services/parametres.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class ParametresController {
  static get(req: AuthenticatedRequest, res: Response) {
    try {
      const par = ParametresService.get();
      res.json(par);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static update(req: AuthenticatedRequest, res: Response) {
    try {
      const data = req.body;
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const updated = ParametresService.update(data, operatorUsername, operatorRole);
      res.json(updated);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static backup(req: AuthenticatedRequest, res: Response) {
    try {
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      const result = ParametresService.backup(operatorUsername, operatorRole);
      res.json(result);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
