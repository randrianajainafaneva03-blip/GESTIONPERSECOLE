import { dbInstance } from '../db';
import { Parametres } from '../../src/types';

export class ParametresModel {
  static get(): Parametres {
    return dbInstance.getParametres();
  }

  static update(data: any): Parametres {
    const current = dbInstance.getParametres();
    Object.assign(current, data);
    dbInstance.save();
    return current;
  }

  static save(): void {
    dbInstance.save();
  }
}
