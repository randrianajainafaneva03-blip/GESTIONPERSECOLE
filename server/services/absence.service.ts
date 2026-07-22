import { AbsenceModel } from '../models/absence.model';
import { PersonnelModel } from '../models/personnel.model';
import { ActiviteModel } from '../models/activite.model';
import { NotificationModel } from '../models/notification.model';
import { Absence } from '../../src/types';

export class AbsenceService {
  static getAll(): Absence[] {
    return AbsenceModel.getAll();
  }

  static create(
    personnelId: string, 
    date_debut: string, 
    date_fin: string, 
    motif: string, 
    justification_url: string,
    operatorUsername: string,
    operatorRole: string
  ): Absence {
    const p = PersonnelModel.findById(personnelId);
    if (!p) {
      throw new Error('Personnel introuvable.');
    }

    const newAbs: Absence = {
      id: `abs_${Date.now()}`,
      personnelId,
      nomComplet: `${p.nom} ${p.prenom}`,
      departement: p.departement,
      date_debut,
      date_fin,
      motif,
      statut: 'EN_ATTENTE',
      justification_url: justification_url || ''
    };

    AbsenceModel.create(newAbs);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Déclaration absence',
      `Déclaration d'absence pour ${newAbs.nomComplet} du ${date_debut} au ${date_fin}.`
    );

    NotificationModel.create(
      "Nouvelle d'absence déclarée",
      `L'enseignant ${newAbs.nomComplet} a déposé une déclaration d'absence pour le motif: ${motif}.`,
      ['ADMIN', 'PROVISEUR', 'SURVEILLANT']
    );

    return newAbs;
  }

  static updateStatut(
    id: string, 
    statut: 'EN_ATTENTE' | 'JUSTIFIE' | 'REFUSE', 
    operatorUsername: string, 
    operatorRole: string
  ): Absence {
    const abs = AbsenceModel.findById(id);
    if (!abs) {
      throw new Error('Absence introuvable.');
    }

    const updated = AbsenceModel.updateStatut(id, statut);
    if (!updated) {
      throw new Error('La mise à jour du statut a échoué.');
    }

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Validation d\'absence',
      `L'absence de ${updated.nomComplet} a été marquée comme '${statut}'.`
    );

    if (statut === 'JUSTIFIE') {
      NotificationModel.create(
        'Absence Validée - Remplacement Requis',
        `L'absence de ${updated.nomComplet} est approuvée. Veuillez organiser un remplacement.`,
        ['PROVISEUR', 'SURVEILLANT']
      );
    }

    return updated;
  }
}
