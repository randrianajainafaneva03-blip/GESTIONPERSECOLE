import bcrypt from 'bcryptjs';
import { PersonnelModel } from '../models/personnel.model';
import { UserModel } from '../models/user.model';
import { EmploiTempsModel } from '../models/emploiTemps.model';
import { ActiviteModel } from '../models/activite.model';
import { Personnel, UserRole } from '../../src/types';

export class PersonnelService {
  static getAll(): Personnel[] {
    return PersonnelModel.getAll();
  }

  static getById(id: string): Personnel | undefined {
    return PersonnelModel.findById(id);
  }

  static create(pData: Personnel, operatorUsername: string, operatorRole: string): Personnel | null {
    // Vérifier l'unicité du matricule
    const exist = PersonnelModel.findByMatricule(pData.matricule);
    if (exist) {
      return null;
    }

    const newId = `p_${Date.now()}`;
    const newP: Personnel = {
      ...pData,
      id: newId,
      photo: pData.photo || ''
    };

    PersonnelModel.create(newP);

    // Créer un compte de connexion par défaut si l'utilisateur n'existe pas
    const usernames = UserModel.getAll().map(u => u.username);
    let defaultUsername = pData.prenom.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    if (usernames.includes(defaultUsername)) {
      defaultUsername = `${defaultUsername}${Math.floor(Math.random() * 90) + 10}`;
    }

    const defaultPassHash = bcrypt.hashSync('enseignant123', 10);
    const userRole: UserRole = pData.fonction.toLowerCase().includes('surveillant') ? 'SURVEILLANT' : 'ENSEIGNANT';

    UserModel.create({
      id: `u_${Date.now()}`,
      username: defaultUsername,
      name: `${pData.nom} ${pData.prenom}`,
      role: userRole,
      personnelId: newId,
      email: pData.email,
      active: true,
      passwordHash: defaultPassHash
    });

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Ajout personnel',
      `Création du membre du personnel ${pData.nom} ${pData.prenom} (Matricule: ${pData.matricule}) et de son compte utilisateur '${defaultUsername}'.`
    );

    return newP;
  }

  static update(id: string, pData: Personnel, operatorUsername: string, operatorRole: string): Personnel | null {
    const current = PersonnelModel.findById(id);
    if (!current) return null;

    // Empêcher l'affectation d'un matricule déjà pris par quelqu'un d'autre
    if (pData.matricule !== current.matricule) {
      const matchMatricule = PersonnelModel.findByMatricule(pData.matricule);
      if (matchMatricule) {
        throw new Error(`Le matricule '${pData.matricule}' appartient déjà à un autre membre du personnel.`);
      }
    }

    const updated = PersonnelModel.update(id, pData);
    if (!updated) return null;

    // Update username, name and email of associated user
    const associatedUser = UserModel.findByPersonnelId(id);
    if (associatedUser) {
      associatedUser.name = `${updated.nom} ${updated.prenom}`;
      associatedUser.email = updated.email;
      UserModel.save();
    }

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Modification personnel',
      `Mise à jour du profil de ${updated.nom} ${updated.prenom} (Matricule: ${updated.matricule}).`
    );

    return updated;
  }

  static delete(id: string, operatorUsername: string, operatorRole: string): boolean {
    const p = PersonnelModel.findById(id);
    if (!p) return false;

    // Supprimer rattaché
    PersonnelModel.delete(id);
    UserModel.deleteByPersonnelId(id);
    EmploiTempsModel.deleteByPersonnelId(id);

    ActiviteModel.create(
      operatorUsername,
      operatorRole,
      'Suppression personnel',
      `Suppression définitive du personnel ${p.nom} ${p.prenom} (Matricule: ${p.matricule}) et de toutes ses données liées.`
    );

    return true;
  }
}
