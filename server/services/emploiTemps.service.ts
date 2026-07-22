import { EmploiTempsModel } from '../models/emploiTemps.model';
import { PersonnelModel } from '../models/personnel.model';
import { ActiviteModel } from '../models/activite.model';
import { EmploiTemps } from '../../src/types';

export class EmploiTempsService {
  static getAll(): EmploiTemps[] {
    return EmploiTempsModel.getAll();
  }

  static create(slotData: EmploiTemps, operatorUsername: string, operatorRole: string): EmploiTemps {
    const t = PersonnelModel.findById(slotData.personnelId);
    if (!t) {
      throw new Error('Enseignant cible introuvable.');
    }

    const check = EmploiTempsModel.checkConflit(
      slotData.personnelId, 
      slotData.jour, 
      slotData.heure_debut, 
      slotData.heure_fin, 
      slotData.salle
    );

    if (check.conflit) {
      throw new Error(`Conflit de planification détecté : ${check.motif}`);
    }

    const newSlot: EmploiTemps = {
      ...slotData,
      id: `slot_${Date.now()}`,
      nomEnseignant: `${t.nom} ${t.prenom}`
    };

    EmploiTempsModel.create(newSlot);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Ajout emploi du temps',
      `Planification cours du ${slotData.jour} (${slotData.heure_debut}-${slotData.heure_fin}) pour ${newSlot.nomEnseignant} en ${slotData.salle}.`
    );

    return newSlot;
  }

  static delete(id: string, operatorUsername: string, operatorRole: string): void {
    const slot = EmploiTempsModel.findById(id);
    if (!slot) {
      throw new Error('Cours introuvable.');
    }

    EmploiTempsModel.delete(id);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Suppression cours emploi du temps',
      `Retrait du cours de ${slot.nomEnseignant} (${slot.matiere}) en salle ${slot.salle} le ${slot.jour}.`
    );
  }
}
