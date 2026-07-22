import { ActiviteModel } from '../models/activite.model';
import { Activite } from '../../src/types';

export class ActiviteService {
  static getAll(): Activite[] {
    return ActiviteModel.getAll();
  }
}
