import { dbInstance } from '../db';
import { Absence } from '../../src/types';

export class AbsenceModel {
  static getAll(): Absence[] {
    return dbInstance.getAbsences();
  }

  static findById(id: string): Absence | undefined {
    return dbInstance.getAbsences().find(x => x.id === id);
  }

  static create(abs: Absence): void {
    dbInstance.getAbsences().unshift(abs);
    dbInstance.save();
  }

  static updateStatut(id: string, statut: 'EN_ATTENTE' | 'JUSTIFIE' | 'REFUSE'): Absence | null {
    const idx = dbInstance.getAbsences().findIndex(x => x.id === id);
    if (idx === -1) return null;

    dbInstance.getAbsences()[idx].statut = statut;
    dbInstance.save();
    return dbInstance.getAbsences()[idx];
  }

  static filterByPersonnelId(personnelId: string): Absence[] {
    return dbInstance.getAbsences().filter(a => a.personnelId === personnelId);
  }
}
