import { CongeModel } from '../models/conge.model';
import { PersonnelModel } from '../models/personnel.model';
import { ActiviteModel } from '../models/activite.model';
import { NotificationModel } from '../models/notification.model';
import { Conge } from '../../src/types';

export class CongeService {
  static getAll(): Conge[] {
    return CongeModel.getAll();
  }

  static create(
    personnelId: string, 
    date_debut: string, 
    date_fin: string, 
    type: Conge['type'], 
    motif: string,
    operatorUsername: string,
    operatorRole: string
  ): Conge {
    const p = PersonnelModel.findById(personnelId);
    if (!p) {
      throw new Error('Membre du personnel introuvable.');
    }

    const start = new Date(date_debut);
    const end = new Date(date_fin);
    const timeDiff = end.getTime() - start.getTime();
    const solde_pris = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1;

    if (solde_pris <= 0) {
      throw new Error('Dates invalides. La date de fin doit être postérieure à celle de début.');
    }

    if (type === 'ANNUEL') {
      const soldeRestant = CongeModel.getSoldeRestant(personnelId);
      if (solde_pris > soldeRestant) {
        throw new Error(`Solde de congé insuffisant. Vous demandez ${solde_pris} jours mais votre solde actuel affiche seulement ${soldeRestant} jours restants.`);
      }
    }

    const newConge: Conge = {
      id: `cong_${Date.now()}`,
      personnelId,
      nomComplet: `${p.nom} ${p.prenom}`,
      date_debut,
      date_fin,
      type,
      motif,
      statut: 'EN_ATTENTE',
      solde_pris
    };

    CongeModel.create(newConge);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Demande de congé',
      `Demande de congé ${type} de ${solde_pris} jours introduite par ${newConge.nomComplet}.`
    );

    NotificationModel.create(
      'Nouvelle demande de congé',
      `${newConge.nomComplet} sollicite un congé de type ${type} pour ${solde_pris} jours.`,
      ['ADMIN', 'PROVISEUR']
    );

    return newConge;
  }

  static updateStatut(
    id: string, 
    statut: 'EN_ATTENTE' | 'APPROUVE' | 'REFUSE', 
    operatorUsername: string, 
    operatorRole: string
  ): Conge {
    const conge = CongeModel.findById(id);
    if (!conge) {
      throw new Error('Demande de congé introuvable.');
    }

    const updated = CongeModel.updateStatut(id, statut);
    if (!updated) {
      throw new Error('La mise à jour du statut de congé a échoué.');
    }

    if (statut === 'APPROUVE') {
      const p = PersonnelModel.findById(conge.personnelId);
      if (p) {
        p.statut = 'CONGE';
        PersonnelModel.update(p.id, { statut: 'CONGE' });
      }
    }

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Traitement congé',
      `Demande de congé de ${conge.nomComplet} a été '${statut}' par la direction.`
    );

    NotificationModel.create(
      'Décision Congé Rendu',
      `Le congé de ${conge.nomComplet} a été ${statut === 'APPROUVE' ? 'approuvé' : 'refusé'}.`,
      ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    );

    return updated;
  }

  static getSolde(personnelId: string): any {
    const totalMaxAnnuel = 30;
    const soldeRestant = CongeModel.getSoldeRestant(personnelId);
    return {
      totalOctroye: totalMaxAnnuel,
      totalPris: totalMaxAnnuel - soldeRestant,
      totalRestant: soldeRestant
    };
  }
}
