import { dbInstance } from '../db';
import { Activite } from '../../src/types';

export class ActiviteModel {
  static getAll(): Activite[] {
    return dbInstance.getActivites();
  }

  static create(username: string, role: string, action: string, details: string): Activite {
    return dbInstance.addActivite(username, role, action, details);
  }
}
