/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { 
  User, Personnel, Presence, Absence, Remplacement, 
  EmploiTemps, Conge, Activite, Notification, Parametres, UserRole 
} from '../src/types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Interface décrivant la structure complète de la base de données
export interface DatabaseSchema {
  users: (User & { passwordHash: string })[];
  personnels: Personnel[];
  presences: Presence[];
  absences: Absence[];
  remplacements: Remplacement[];
  emplois_temps: EmploiTemps[];
  conges: Conge[];
  activites: Activite[];
  notifications: Notification[];
  parametres: Parametres;
}

// Données initiales par défaut (Jeu de données de démonstration)
const initialParametres: Parametres = {
  logo: '', // Point de départ vide, l'UI pourra afficher le logo par défaut ou uploader
  nomLycee: 'Lycée Raombana',
  adresseLycee: 'Anosy Avaratra, Antananarivo 101, Madagascar',
  telLycee: '+261 34 11 234 56',
  emailLycee: 'contact@lyceeraombana.mg',
  devise: 'Patrie - Progrès - Excellence',
  anneeScolaire: '2025-2026'
};

export class DatabaseManager {
  private db: DatabaseSchema;

  constructor() {
    this.db = this.loadDatabase();
  }

  // Charger ou initialiser la base de données
  private loadDatabase(): DatabaseSchema {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(fileContent);
      } catch (e) {
        console.error('Erreur de lecture de la base de données, réinitialisation...', e);
      }
    }

    // Si on doit initialiser de zéro, on crée le jeu de données démo complet
    const db = this.createDefaultDemoDatabase();
    this.saveDatabaseState(db);
    return db;
  }

  // Sauvegarder l'état actuel de la base
  private saveDatabaseState(state: DatabaseSchema): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
    } catch (e) {
      console.error('Erreur lors de l\'écriture du fichier de base de données:', e);
    }
  }

  public save(): void {
    this.saveDatabaseState(this.db);
  }

  // Générer des données de démo réalistes (avec noms malagasy & français d'Antananarivo)
  private createDefaultDemoDatabase(): DatabaseSchema {
    const salt = bcrypt.genSaltSync(10);
    
    // Mots de passe par défaut hashés
    const adminPass = bcrypt.hashSync('admin123', salt);
    const provPass = bcrypt.hashSync('proviseur123', salt);
    const survPass = bcrypt.hashSync('surveillant123', salt);
    const enseignantPass = bcrypt.hashSync('enseignant123', salt);

    // 1. Liste du Personnel initial
    const personnels: Personnel[] = [
      {
        id: 'p1',
        matricule: 'PERS-001',
        nom: 'RANDRIAMILENTO',
        prenom: 'Jean-Luc',
        sexe: 'M',
        date_naissance: '1975-04-12',
        telephone: '+261 34 88 541 21',
        email: 'jeanluc.randri@lyceeraombana.mg',
        adresse: 'Lot IVG 42 Ampandrana, Antananarivo',
        photo: '',
        fonction: 'Proviseur',
        departement: 'ADMINISTRATION',
        date_embauche: '2015-09-01',
        statut: 'ACTIF'
      },
      {
        id: 'p2',
        matricule: 'PERS-002',
        nom: 'RASOARIMANANA',
        prenom: 'Aimée Marie',
        sexe: 'F',
        date_naissance: '1982-08-24',
        telephone: '+261 33 45 781 02',
        email: 'aimee.rasoari@lyceeraombana.mg',
        adresse: 'Lot II M 51 Bis Analamahitsy, Antananarivo',
        photo: '',
        fonction: 'Surveillant Général',
        departement: 'ADMINISTRATION',
        date_embauche: '2018-01-15',
        statut: 'ACTIF'
      },
      {
        id: 'p3',
        matricule: 'PERS-101',
        nom: 'RAKOTOMALALA',
        prenom: 'Faneva',
        sexe: 'M',
        date_naissance: '1988-11-03',
        telephone: '+261 32 11 984 65',
        email: 'faneva.rakoto@lyceeraombana.mg',
        adresse: 'Lot IPB 22 Anosy Avaratra, Antananarivo',
        photo: '',
        fonction: 'Enseignant de Mathématiques',
        departement: 'MATHEMATIQUES',
        date_embauche: '2020-10-01',
        statut: 'ACTIF'
      },
      {
        id: 'p4',
        matricule: 'PERS-102',
        nom: 'ANDRIANARIVO',
        prenom: 'Harilala',
        sexe: 'F',
        date_naissance: '1990-05-18',
        telephone: '+261 34 09 123 45',
        email: 'harilala.andria@lyceeraombana.mg',
        adresse: 'Lot III F 77 Itaosy, Antananarivo',
        photo: '',
        fonction: 'Enseignant de SVT (Sciences de la Vie)',
        departement: 'SCIENCES',
        date_embauche: '2021-09-01',
        statut: 'ACTIF'
      },
      {
        id: 'p5',
        matricule: 'PERS-103',
        nom: 'RABEMANANJARA',
        prenom: 'Thierry',
        sexe: 'M',
        date_naissance: '1984-02-14',
        telephone: '+261 33 22 101 44',
        email: 'thierry.rabe@lyceeraombana.mg',
        adresse: 'Lot B-21 Sabotsy Namehana, Antananarivo',
        photo: '',
        fonction: 'Enseignant d\'Histoire-Géographie',
        departement: 'HISTOIRE_GEO',
        date_embauche: '2019-11-15',
        statut: 'ACTIF'
      },
      {
        id: 'p6',
        matricule: 'PERS-104',
        nom: 'ROBSON',
        prenom: 'Sahondra',
        sexe: 'F',
        date_naissance: '1992-07-29',
        telephone: '+261 34 65 321 00',
        email: 'sahondra.robson@lyceeraombana.mg',
        adresse: 'Lot IVT 109 Ivandry, Antananarivo',
        photo: '',
        fonction: 'Enseignant de Français',
        departement: 'LETTRES',
        date_embauche: '2022-03-01',
        statut: 'ACTIF'
      }
    ];

    // 2. Utilisateurs système correspondants
    const users = [
      {
        id: 'u1',
        username: 'admin',
        name: 'Administrateur Général',
        role: 'ADMIN' as UserRole,
        email: 'admin@lyceeraombana.mg',
        active: true,
        passwordHash: adminPass
      },
      {
        id: 'u2',
        username: 'proviseur',
        name: 'Jean-Luc RANDRIAMILENTO',
        role: 'PROVISEUR' as UserRole,
        personnelId: 'p1',
        email: 'jeanluc.randri@lyceeraombana.mg',
        active: true,
        passwordHash: provPass
      },
      {
        id: 'u3',
        username: 'surveillant',
        name: 'Aimée Marie RASOARIMANANA',
        role: 'SURVEILLANT' as UserRole,
        personnelId: 'p2',
        email: 'aimee.rasoari@lyceeraombana.mg',
        active: true,
        passwordHash: survPass
      },
      {
        id: 'u4',
        username: 'faneva',
        name: 'Faneva RAKOTOMALALA',
        role: 'ENSEIGNANT' as UserRole,
        personnelId: 'p3',
        email: 'faneva.rakoto@lyceeraombana.mg',
        active: true,
        passwordHash: enseignantPass
      },
      {
        id: 'u5',
        username: 'harilala',
        name: 'Harilala ANDRIANARIVO',
        role: 'ENSEIGNANT' as UserRole,
        personnelId: 'p4',
        email: 'harilala.andria@lyceeraombana.mg',
        active: true,
        passwordHash: enseignantPass
      }
    ];

    // 3. Emplois du Temps initial pour tester les conflits d'enseignants ou de salles
    const emplois_temps: EmploiTemps[] = [
      {
        id: 'e1',
        personnelId: 'p3',
        nomEnseignant: 'RAKOTOMALALA Faneva',
        matiere: 'Mathématiques',
        classe: 'Terminale S1',
        jour: 'LUNDI',
        heure_debut: '08:00',
        heure_fin: '10:00',
        salle: 'Salle de Conférence'
      },
      {
        id: 'e2',
        personnelId: 'p3',
        nomEnseignant: 'RAKOTOMALALA Faneva',
        matiere: 'Mathématiques',
        classe: 'Seconde A',
        jour: 'LUNDI',
        heure_debut: '10:15',
        heure_fin: '12:15',
        salle: 'Salle 102'
      },
      {
        id: 'e3',
        personnelId: 'p4',
        nomEnseignant: 'ANDRIANARIVO Harilala',
        matiere: 'SVT',
        classe: 'Première S',
        jour: 'LUNDI',
        heure_debut: '08:00',
        heure_fin: '10:00',
        salle: 'Labo Biologie'
      },
      {
        id: 'e4',
        personnelId: 'p5',
        nomEnseignant: 'RABEMANANJARA Thierry',
        matiere: 'Histoire-Géo',
        classe: 'Terminale L',
        jour: 'MARDI',
        heure_debut: '14:00',
        heure_fin: '16:00',
        salle: 'Salle 204'
      }
    ];

    // 4. Activités d'audit de départ
    const activites: Activite[] = [
      {
        id: 'act1',
        qui: 'Système',
        role: 'SYSTEM',
        quand: new Date(Date.now() - 24 * 3600 * 1000 * 2).toISOString(),
        action: 'Initialisation Base de données',
        details: 'Génération du jeu de données de démonstration du Lycée Raombana.'
      },
      {
        id: 'act2',
        qui: 'admin',
        role: 'ADMIN',
        quand: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        action: 'Configuration Système',
        details: 'Paramétrage initial des coordonnées géographiques et coordonnées email du lycée.'
      }
    ];

    // 5. Présences de test (Création de présences sur les 5 derniers jours)
    const presences: Presence[] = [];
    const today = new Date().toISOString().split('T')[0];
    
    // Ajout de quelques pointages historiques pour les enseignants et surveillants
    for (let i = 1; i <= 5; i++) {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - i);
      const dateStr = pastDate.toISOString().split('T')[0];
      
      presences.push({
        id: `pres-h1-${i}`,
        personnelId: 'p3',
        nomComplet: 'RAKOTOMALALA Faneva',
        date: dateStr,
        heure: '07:48:12',
        statut: 'PRESENT',
        note: 'Présence standard enregistrée'
      });
      presences.push({
        id: `pres-h2-${i}`,
        personnelId: 'p4',
        nomComplet: 'ANDRIANARIVO Harilala',
        date: dateStr,
        heure: '08:05:43',
        statut: 'RETARD',
        note: 'Retard de 5 minutes dû aux transports'
      });
      presences.push({
        id: `pres-h3-${i}`,
        personnelId: 'p1',
        nomComplet: 'RANDRIAMILENTO Jean-Luc',
        date: dateStr,
        heure: '07:30:00',
        statut: 'PRESENT',
        note: 'Arrivée matinale administrative'
      });
    }

    // Pointages directs du jour
    presences.push({
      id: 'pres-today-1',
      personnelId: 'p1',
      nomComplet: 'RANDRIAMILENTO Jean-Luc',
      date: today,
      heure: '07:35:10',
      statut: 'PRESENT',
      note: 'Direction Générale'
    });
    
    presences.push({
      id: 'pres-today-2',
      personnelId: 'p2',
      nomComplet: 'RASOARIMANANA Aimée Marie',
      date: today,
      heure: '07:44:18',
      statut: 'PRESENT',
      note: 'Ouverture des barrières scolaires'
    });

    // 6. Absences
    const absences: Absence[] = [
      {
        id: 'abs1',
        personnelId: 'p5',
        nomComplet: 'RABEMANANJARA Thierry',
        departement: 'HISTOIRE_GEO',
        date_debut: today,
        date_fin: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
        motif: 'Grippe saisonnière sévère avec certificat médical',
        statut: 'JUSTIFIE',
        justification_url: '/uploads/certificat_medical_rabe.pdf'
      }
    ];

    // 7. Congés de départ
    const conges: Conge[] = [
      {
        id: 'cong1',
        personnelId: 'p6',
        nomComplet: 'ROBSON Sahondra',
        date_debut: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString().split('T')[0],
        date_fin: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
        type: 'ANNUEL',
        motif: 'Visite familiale en province (Fianarantsoa)',
        statut: 'APPROUVE',
        solde_pris: 8
      }
    ];

    // 8. Remplacements correspondants aux absences
    const replacements: Remplacement[] = [
      {
        id: 'remp1',
        enseignant_absent_id: 'p5',
        nom_absent: 'RABEMANANJARA Thierry',
        remplacant_id: 'p3', // Rakotomalala Faneva prend son heure
        nom_remplacant: 'RAKOTOMALALA Faneva',
        matiere: 'Histoire-Géo (Assistance ponctuelle)',
        date: today,
        statut: 'VALIDE'
      }
    ];

    // 9. Notifications d'accueil
    const notifications: Notification[] = [
      {
        id: 'not1',
        titre: 'Nouvelle déclaration d\'absence',
        message: 'Thierry RABEMANANJARA a déclaré une absence médicale pour aujourd\'hui. Pièce jointe validée.',
        quand: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
        rolesDestinataires: ['ADMIN', 'PROVISEUR', 'SURVEILLANT'],
        luPar: []
      },
      {
        id: 'not2',
        titre: 'Demande de Congé Soumise',
        message: 'Sahondra ROBSON a émis une demande de congé annuel de 8 jours.',
        quand: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
        rolesDestinataires: ['ADMIN', 'PROVISEUR'],
        luPar: ['u2']
      }
    ];

    return {
      users,
      personnels,
      presences,
      absences,
      remplacements: replacements,
      emplois_temps,
      conges,
      activites,
      notifications,
      parametres: initialParametres
    };
  }

  // --- REQUÊTES / OPERATIONS DU PERSONNEL ---

  public getUsers() {
    return this.db.users;
  }

  public getPersonnels() {
    return this.db.personnels;
  }

  public getPresences() {
    return this.db.presences;
  }

  public getAbsences() {
    return this.db.absences;
  }

  public getRemplacements() {
    return this.db.remplacements;
  }

  public getEmploiTemps() {
    return this.db.emplois_temps;
  }

  public getConges() {
    return this.db.conges;
  }

  public getActivites() {
    return this.db.activites;
  }

  public getNotifications() {
    return this.db.notifications;
  }

  public getParametres() {
    return this.db.parametres;
  }

  // Enregistrer logs d'audit
  public addActivite(username: string, role: string, action: string, details: string) {
    const act: Activite = {
      id: `act_${Date.now()}`,
      qui: username,
      role: role,
      quand: new Date().toISOString(),
      action,
      details
    };
    this.db.activites.unshift(act);
    this.save();
    return act;
  }

  // Créer une notification temps réel
  public addNotification(titre: string, message: string, rolesDestinataires: UserRole[]) {
    const notif: Notification = {
      id: `notif_${Date.now()}`,
      titre,
      message,
      quand: new Date().toISOString(),
      rolesDestinataires,
      luPar: []
    };
    this.db.notifications.unshift(notif);
    this.save();
    return notif;
  }

  // Vérification de conflits d'emploi du temps
  // Un enseignant ne peut pas être à deux endroits à la fois
  // Une salle ne peut pas être réservée par deux classes ou cours différents à la fois
  public checkEmploiTempsConflit(
    personnelId: string, 
    jour: string, 
    heure_debut: string, 
    heure_fin: string, 
    salle: string,
    idAignorer?: string
  ): { conflit: boolean; motif?: string } {
    
    // Convertir l'heure en minutes depuis 0h00 pour simplifier l'analyse de plages horaires
    const toMinutes = (h: string) => {
      const parts = h.split(':');
      return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
    };

    const debut = toMinutes(heure_debut);
    const fin = toMinutes(heure_fin);

    if (debut >= fin) {
      return { conflit: true, motif: 'L\'heure de début doit être strictement antérieure à l\'heure de fin.' };
    }

    for (const item of this.db.emplois_temps) {
      if (idAignorer && item.id === idAignorer) continue;

      if (item.jour === jour) {
        const itemDebut = toMinutes(item.heure_debut);
        const itemFin = toMinutes(item.heure_fin);

        // Vérifier si les deux plages horaires se chevauchent
        const chevauchement = Math.max(debut, itemDebut) < Math.min(fin, itemFin);

        if (chevauchement) {
          // Conflit enseignant
          if (item.personnelId === personnelId) {
            return {
              conflit: true,
              motif: `L'enseignant est déjà programmé sur ce créneau (${item.heure_debut} - ${item.heure_fin}) avec la classe ${item.classe}.`
            };
          }
          // Conflit salle
          if (item.salle.toLowerCase() === salle.toLowerCase() && salle.trim() !== '') {
            return {
              conflit: true,
              motif: `La salle '${item.salle}' est occupée sur ce créneau par ${item.nomEnseignant} pour la classe ${item.classe}.`
            };
          }
        }
      }
    }

    return { conflit: false };
  }

  // Calcul du solde de congé disponible
  public getSoldeCongeRestant(personnelId: string): number {
    const totalMaxAnnuel = 30; // Solde légal de base
    const congesPris = this.db.conges
      .filter(c => c.personnelId === personnelId && c.statut === 'APPROUVE' && c.type === 'ANNUEL')
      .reduce((sum, c) => sum + c.solde_pris, 0);
    
    return Math.max(0, totalMaxAnnuel - congesPris);
  }
}

export const dbInstance = new DatabaseManager();
