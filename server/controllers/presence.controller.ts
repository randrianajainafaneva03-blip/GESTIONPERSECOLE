import { Response } from 'express';
import { PresenceService } from '../services/presence.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class PresenceController {
  static getAll(req: AuthenticatedRequest, res: Response) {
    try {
      const records = PresenceService.getAll();
      res.json(records);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static getToday(req: AuthenticatedRequest, res: Response) {
    try {
      const targetId = req.params.personnelId;
      const presence = PresenceService.getTodayPresence(targetId);
      res.json(presence || null);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static async pointer(req: AuthenticatedRequest, res: Response) {
    try {
      const { personnelId, photo, note } = req.body;
      const targetId = personnelId || req.user?.personnelId;

      if (!targetId) {
        return res.status(400).json({ error: 'ID du membre du personnel requis pour enregistrer le pointage.' });
      }

      const operatorRole = req.user?.role || 'ENSEIGNANT';
      const record = await PresenceService.submitPointage(targetId, photo, note, operatorRole);
      res.status(201).json(record);
    } catch (e: any) {
      res.status(400).json({ error: e.message });
    }
  }
}
