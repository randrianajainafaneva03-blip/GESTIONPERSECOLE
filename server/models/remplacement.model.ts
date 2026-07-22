import { dbInstance } from '../db';
import { Remplacement } from '../../src/types';

export class RemplacementModel {
  static getAll(): Remplacement[] {
    return dbInstance.getRemplacements();
  }

  static findById(id: string): Remplacement | undefined {
    return dbInstance.getRemplacements().find(x => x.id === id);
  }

  static create(remp: Remplacement): void {
    dbInstance.getRemplacements().unshift(remp);
    dbInstance.save();
  }

  static updateStatut(id: string, statut: 'PROPOSE' | 'VALIDE' | 'REFUSE'): Remplacement | null {
    const r = dbInstance.getRemplacements().find(x => x.id === id);
    if (!r) return null;

    r.statut = statut;
    dbInstance.save();
    return r;
  }
}
