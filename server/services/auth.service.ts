import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserModel, UserSchema } from '../models/user.model';
import { ActiviteModel } from '../models/activite.model';
import { UserRole } from '../../src/types';
import { JSON_SECRET } from '../middlewares/auth';

export class AuthService {
  static async login(username: string, pass: string): Promise<{ token: string; user: any } | null> {
    const user = UserModel.findByUsername(username);
    if (!user || !user.active) {
      return null;
    }

    const isMatch = bcrypt.compareSync(pass, user.passwordHash);
    if (!isMatch) {
      return null;
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, name: user.name, personnelId: user.personnelId },
      JSON_SECRET,
      { expiresIn: '24h' }
    );

    // Auditer l'activité
    ActiviteModel.create(
      user.username,
      user.role,
      'Connexion',
      `L'utilisateur ${user.name} s'est connecté au système.`
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        email: user.email,
        personnelId: user.personnelId
      }
    };
  }

  static async getProfile(userId: string): Promise<any | null> {
    const user = UserModel.findById(userId);
    if (!user) return null;
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role,
      email: user.email,
      personnelId: user.personnelId
    };
  }

  static async changePassword(userId: string, oldP: string, newP: string): Promise<boolean> {
    const user = UserModel.findById(userId);
    if (!user) return false;

    if (!bcrypt.compareSync(oldP, user.passwordHash)) {
      return false;
    }

    user.passwordHash = bcrypt.hashSync(newP, 10);
    UserModel.save();

    ActiviteModel.create(
      user.username,
      user.role,
      'Changement mot de passe',
      'Le mot de passe a été modifié avec succès.'
    );

    return true;
  }

  static async resetPassword(adminUsername: string, adminRole: string, targetUserId: string, defaultPass: string): Promise<boolean> {
    const user = UserModel.findById(targetUserId);
    if (!user) return false;

    user.passwordHash = bcrypt.hashSync(defaultPass, 10);
    UserModel.save();

    ActiviteModel.create(
      adminUsername,
      adminRole,
      'Réinitialisation mot de passe',
      `Réinitialisation du mot de passe de l'utilisateur ${user.username}`
    );

    return true;
  }
}
