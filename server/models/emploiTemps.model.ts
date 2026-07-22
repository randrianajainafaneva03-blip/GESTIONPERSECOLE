import { dbInstance } from '../db';
import { EmploiTemps } from '../../src/types';

export class EmploiTempsModel {
  static getAll(): EmploiTemps[] {
    return dbInstance.getEmploiTemps();
  }

  static findById(id: string): EmploiTemps | undefined {
    return dbInstance.getEmploiTemps().find(e => e.id === id);
  }

  static create(slot: EmploiTemps): void {
    dbInstance.getEmploiTemps().push(slot);
    dbInstance.save();
  }

  static delete(id: string): boolean {
    const idx = dbInstance.getEmploiTemps().findIndex(e => e.id === id);
    if (idx === -1) return false;

    dbInstance.getEmploiTemps().splice(idx, 1);
    dbInstance.save();
    return true;
  }

  static deleteByPersonnelId(personnelId: string): void {
    const filtered = dbInstance.getEmploiTemps().filter(e => e.personnelId !== personnelId);
    // Directly replace items in emplois_temps array
    const all = dbInstance.getEmploiTemps();
    all.length = 0;
    filtered.forEach(item => all.push(item));
    dbInstance.save();
  }

  static checkConflit(
    personnelId: string, 
    jour: string, 
    heure_debut: string, 
    heure_fin: string, 
    salle: string
  ): { conflit: boolean; motif?: string } {
    return dbInstance.checkEmploiTempsConflit(personnelId, jour, heure_debut, heure_fin, salle);
  }
}
