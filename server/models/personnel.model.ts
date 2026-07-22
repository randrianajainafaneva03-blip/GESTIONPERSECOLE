import { dbInstance } from '../db';
import { Personnel } from '../../src/types';

export class PersonnelModel {
  static getAll(): Personnel[] {
    return dbInstance.getPersonnels();
  }

  static findById(id: string): Personnel | undefined {
    return dbInstance.getPersonnels().find(p => p.id === id);
  }

  static findByMatricule(matricule: string): Personnel | undefined {
    return dbInstance.getPersonnels().find(p => p.matricule === matricule);
  }

  static create(p: Personnel): void {
    dbInstance.getPersonnels().push(p);
    dbInstance.save();
  }

  static update(id: string, updateData: Partial<Personnel>): Personnel | null {
    const idx = dbInstance.getPersonnels().findIndex(p => p.id === id);
    if (idx === -1) return null;

    dbInstance.getPersonnels()[idx] = {
      ...dbInstance.getPersonnels()[idx],
      ...updateData,
      id // maintain integrity of id
    };
    dbInstance.save();
    return dbInstance.getPersonnels()[idx];
  }

  static delete(id: string): boolean {
    const idx = dbInstance.getPersonnels().findIndex(p => p.id === id);
    if (idx === -1) return false;

    dbInstance.getPersonnels().splice(idx, 1);
    dbInstance.save();
    return true;
  }
}
