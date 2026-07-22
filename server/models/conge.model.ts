import { dbInstance } from '../db';
import { Conge } from '../../src/types';

export class CongeModel {
  static getAll(): Conge[] {
    return dbInstance.getConges();
  }

  static findById(id: string): Conge | undefined {
    return dbInstance.getConges().find(x => x.id === id);
  }

  static create(conge: Conge): void {
    dbInstance.getConges().unshift(conge);
    dbInstance.save();
  }

  static updateStatut(id: string, statut: 'EN_ATTENTE' | 'APPROUVE' | 'REFUSE'): Conge | null {
    const c = dbInstance.getConges().find(x => x.id === id);
    if (!c) return null;

    c.statut = statut;
    dbInstance.save();
    return c;
  }

  static getSoldeRestant(personnelId: string): number {
    return dbInstance.getSoldeCongeRestant(personnelId);
  }
}
