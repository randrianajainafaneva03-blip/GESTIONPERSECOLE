import { ParametresModel } from '../models/parametres.model';
import { PersonnelModel } from '../models/personnel.model';
import { PresenceModel } from '../models/presence.model';
import { AbsenceModel } from '../models/absence.model';
import { ActiviteModel } from '../models/activite.model';
import { Parametres } from '../../src/types';

export class ParametresService {
  static get(): Parametres {
    return ParametresModel.get();
  }

  static update(data: any, operatorUsername: string, operatorRole: string): Parametres {
    const updated = ParametresModel.update(data);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Paramètres lycée modifiés2',
      "Mise à jour des coordonnées et paramètres principaux de l'établissement."
    );

    return updated;
  }

  static backup(operatorUsername: string, operatorRole: string): any {
    const summary = `Sauvegarde complète effectuée de ${PersonnelModel.getAll().length} profils, ${PresenceModel.getAll().length} pointages, et ${AbsenceModel.getAll().length} absences.`;
    
    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Sauvegarde Base de Données',
      summary
    );

    ParametresModel.save();

    return {
      success: true,
      message: 'Base de données exportée et sauvegardée avec succès sur le serveur.',
      timestamp: new Date().toISOString(),
      summary
    };
  }
}
