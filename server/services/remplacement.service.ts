import { RemplacementModel } from '../models/remplacement.model';
import { PersonnelModel } from '../models/personnel.model';
import { ActiviteModel } from '../models/activite.model';
import { NotificationModel } from '../models/notification.model';
import { Remplacement } from '../../src/types';

export class RemplacementService {
  static getAll(): Remplacement[] {
    return RemplacementModel.getAll();
  }

  static suggest(enseignantAbsentId: string): any {
    const teacher = PersonnelModel.findById(enseignantAbsentId);
    if (!teacher) {
      throw new Error('Enseignant introuvable.');
    }

    const confreres = PersonnelModel.getAll().filter(
      p => p.id !== enseignantAbsentId && p.departement === teacher.departement && p.statut === 'ACTIF'
    );

    return {
      confreres_recommandes: confreres.map(c => ({
        id: c.id,
        nomComplet: `${c.nom} ${c.prenom}`,
        email: c.email,
        telephone: c.telephone,
        compatibilite: "100% - Même département"
      }))
    };
  }

  static create(
    enseignant_absent_id: string, 
    remplacant_id: string, 
    matiere: string, 
    date: string,
    operatorUsername: string,
    operatorRole: string
  ): Remplacement {
    const tAbsent = PersonnelModel.findById(enseignant_absent_id);
    const tRemplacant = PersonnelModel.findById(remplacant_id);

    if (!tAbsent || !tRemplacant) {
      throw new Error('Enseignant absent ou remplaçant introuvable.');
    }

    const newRemp: Remplacement = {
      id: `remp_${Date.now()}`,
      enseignant_absent_id,
      nom_absent: `${tAbsent.nom} ${tAbsent.prenom}`,
      remplacant_id,
      nom_remplacant: `${tRemplacant.nom} ${tRemplacant.prenom}`,
      matiere,
      date,
      statut: 'PROPOSE'
    };

    RemplacementModel.create(newRemp);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Création remplacement',
      `Affectation proposée de ${newRemp.nom_remplacant} pour remplacer ${newRemp.nom_absent} le ${date}.`
    );

    NotificationModel.create(
      'Nouveau remplacement proposé',
      `${newRemp.nom_remplacant} est pressenti pour couvrir le cours de ${newRemp.nom_absent} le ${date}.`,
      ['ADMIN', 'PROVISEUR', 'ENSEIGNANT']
    );

    return newRemp;
  }

  static updateStatut(
    id: string, 
    statut: 'PROPOSE' | 'VALIDE' | 'REFUSE', 
    operatorUsername: string, 
    operatorRole: string
  ): Remplacement {
    const remp = RemplacementModel.findById(id);
    if (!remp) {
      throw new Error('Remplacement introuvable.');
    }

    const updated = RemplacementModel.updateStatut(id, statut);
    if (!updated) {
      throw new Error('La mise à jour du statut a échoué.');
    }

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Validation remplacement',
      `Le remplacement de ${updated.nom_absent} par ${updated.nom_remplacant} a été '${statut}'.`
    );

    NotificationModel.create(
      'Statut Remplacement mis à jour',
      `Le remplacement du ${updated.date} a été ${statut === 'VALIDE' ? 'validé' : 'refusé'} par la direction.`,
      ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    );

    return updated;
  }
}
