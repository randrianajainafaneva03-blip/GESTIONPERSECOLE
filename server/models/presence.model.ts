import { dbInstance } from '../db';
import { Presence } from '../../src/types';

export class PresenceModel {
  static getAll(): Presence[] {
    return dbInstance.getPresences();
  }

  static findByPersonnelIdAndDate(personnelId: string, date: string): Presence | undefined {
    return dbInstance.getPresences().find(x => x.personnelId === personnelId && x.date === date);
  }

  static create(pres: Presence): void {
    dbInstance.getPresences().unshift(pres);
    dbInstance.save();
  }

  static filterByDate(date: string): Presence[] {
    return dbInstance.getPresences().filter(p => p.date === date);
  }
}
