import { Response } from 'express';
import { ActiviteService } from '../services/activite.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class ActiviteController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const list = ActiviteService.getAll();
      res.json(list);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
