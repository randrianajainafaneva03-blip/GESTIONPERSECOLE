import { PresenceModel } from '../models/presence.model';
import { PersonnelModel } from '../models/personnel.model';
import { ActiviteModel } from '../models/activite.model';
import { NotificationModel } from '../models/notification.model';
import { Presence } from '../../src/types';

export class PresenceService {
  static getAll(): Presence[] {
    return PresenceModel.getAll();
  }

  static getTodayPresence(personnelId: string): Presence | undefined {
    const todayStr = new Date().toISOString().split('T')[0];
    return PresenceModel.findByPersonnelIdAndDate(personnelId, todayStr);
  }

  static async submitPointage(
    personnelId: string, 
    photo: string, 
    note: string, 
    operatorRole: string
  ): Promise<Presence> {
    const p = PersonnelModel.findById(personnelId);
    if (!p) {
      throw new Error('Membre du personnel introuvable.');
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const dejaPointe = PresenceModel.findByPersonnelIdAndDate(personnelId, todayStr);
    if (dejaPointe) {
      throw new Error(`Vous avez déjà enregistré votre présence aujourd'hui à ${dejaPointe.heure}. Aucun pointage en doublon n'est permis.`);
    }

    const rightNow = new Date();
    const currentHeure = rightNow.toTimeString().split(' ')[0];

    const pointMinutes = rightNow.getHours() * 60 + rightNow.getMinutes();
    const limitsMinutes = 8 * 60 + 5; // Lateness threshold: 08:05

    const pointStatut = pointMinutes > limitsMinutes ? 'RETARD' : 'PRESENT';

    const newPres: Presence = {
      id: `pres_${Date.now()}`,
      personnelId,
      nomComplet: `${p.nom} ${p.prenom}`,
      date: todayStr,
      heure: currentHeure,
      statut: pointStatut,
      photo: photo || '',
      note: note || (pointStatut === 'RETARD' ? 'Pointé en retard' : 'Pointage normal')
    };

    PresenceModel.create(newPres);

    ActiviteModel.create(
      p.matricule,
      operatorRole,
      'Pointage présence',
      `${p.nom} ${p.prenom} a pointé sa présence aujourd'hui à ${currentHeure} (${pointStatut}).`
    );

    if (pointStatut === 'RETARD') {
      NotificationModel.create(
        'Retard signalé !',
        `L'enseignant ${p.nom} ${p.prenom} a pointé en retard aujourd'hui à ${currentHeure}.`,
        ['ADMIN', 'PROVISEUR', 'SURVEILLANT']
      );
    }

    return newPres;
  }
}
