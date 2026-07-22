import { Response } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class DashboardController {
  static getStats(req: AuthenticatedRequest, res: Response) {
    try {
      const stats = DashboardService.getStats();
      res.json(stats);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
