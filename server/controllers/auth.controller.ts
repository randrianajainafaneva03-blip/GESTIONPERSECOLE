import { Response } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthenticatedRequest } from '../middlewares/auth';

export class AuthController {
  static async login(req: any, res: Response) {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Veuillez saisir l'identifiant et le mot de passe." });
      }

      const result = await AuthService.login(username, password);
      if (!result) {
        return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect, ou compte inactif.' });
      }

      res.json(result);
    } catch (e: any) {
      res.status(500).json({ error: e.message || 'Une erreur interne est survenue.' });
    }
  }

  static async getProfile(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Non authentifié.' });
      }
      const profile = await AuthService.getProfile(userId);
      if (!profile) {
        return res.status(404).json({ error: 'Utilisateur introuvable.' });
      }
      res.json(profile);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static async changePassword(req: AuthenticatedRequest, res: Response) {
    try {
      const { oldPassword, newPassword } = req.body;
      const userId = req.user?.id;

      if (!oldPassword || !newPassword || !userId) {
        return res.status(400).json({ error: 'Ancien et nouveau mot de passe requis.' });
      }

      const success = await AuthService.changePassword(userId, oldPassword, newPassword);
      if (!success) {
        return res.status(400).json({ error: 'Ancien mot de passe incorrect ou erreur utilisateur.' });
      }

      res.json({ success: true, message: 'Mot de passe modifié avec succès.' });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static async resetPassword(req: AuthenticatedRequest, res: Response) {
    try {
      const { userId, defaultPassword } = req.body;
      const operatorUsername = req.user?.username || 'SYSTEM';
      const operatorRole = req.user?.role || 'ADMIN';

      if (!userId || !defaultPassword) {
        return res.status(400).json({ error: 'ID utilisateur et mot de passe par défaut requis.' });
      }

      const success = await AuthService.resetPassword(operatorUsername, operatorRole, userId, defaultPassword);
      if (!success) {
        return res.status(404).json({ error: 'Utilisateur introuvable.' });
      }

      res.json({ success: true, message: `Mot de passe réinitialisé à '${defaultPassword}'.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
