import { Response } from 'express';
import { NotificationService } from '../services/notification.service';
import { AuthenticatedRequest } from '../middlewares/auth';
import { UserRole } from '../../src/types';

export class NotificationController {
  static get(req: AuthenticatedRequest, res: Response) {
    try {
      const role = req.user?.role as UserRole;
      if (!role) {
        return res.status(401).json({ error: 'Rôle non identifié.' });
      }
      const filtered = NotificationService.getForRole(role);
      res.json(filtered);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static lire(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Session invalide.' });
      }
      NotificationService.markAsRead(req.params.id, userId);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static lireTout(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      const userRole = req.user?.role;
      if (!userId || !userRole) {
        return res.status(401).json({ error: 'Session invalide.' });
      }

      NotificationService.markAllAsRead(userId, userRole);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
