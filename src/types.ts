/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Définitions des types partagés pour l'application Pers.Raombana

export type UserRole = 'ADMIN' | 'PROVISEUR' | 'SURVEILLANT' | 'ENSEIGNANT';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  personnelId?: string; // Si le compte est lié à un membre du personnel
  email: string;
  active: boolean;
}

export interface Personnel {
  id: string;
  matricule: string;
  nom: string;
  prenom: string;
  sexe: 'M' | 'F';
  date_naissance: string;
  telephone: string;
  email: string;
  adresse: string;
  photo: string; // URL ou données base64
  fonction: string; // ex: Enseignant de Mathématiques, Surveillant, Secrétaire, etc.
  departement: 'MATHEMATIQUES' | 'SCIENCES' | 'LETTRES' | 'ADMINISTRATION' | 'HISTOIRE_GEO' | 'LANGUES';
  date_embauche: string;
  statut: 'ACTIF' | 'CONGE' | 'SUSPENDU' | 'RETRAITE';
}

export interface Presence {
  id: string;
  personnelId: string;
  nomComplet: string; // Caché dénormalisé pour affichage rapide
  date: string; // YYYY-MM-DD
  heure: string; // HH:MM:SS
  statut: 'PRESENT' | 'RETARD' | 'ABSENT_JUSTIFIE' | 'ABSENT_NON_JUSTIFIE';
  photo?: string; // Photo du pointage webcam
  note?: string;
}

export interface Absence {
  id: string;
  personnelId: string;
  nomComplet: string;
  departement: string;
  date_debut: string; // YYYY-MM-DD
  date_fin: string; // YYYY-MM-DD
  motif: string;
  statut: 'EN_ATTENTE' | 'JUSTIFIE' | 'ANNULE' | 'REFUSE';
  justification_url?: string;
}

export interface Remplacement {
  id: string;
  enseignant_absent_id: string;
  nom_absent: string;
  remplacant_id: string;
  nom_remplacant: string;
  matiere: string;
  date: string; // YYYY-MM-DD
  statut: 'PROPOSE' | 'VALIDE' | 'REFUSE';
}

export interface EmploiTemps {
  id: string;
  personnelId: string;
  nomEnseignant: string;
  matiere: string;
  classe: string; // ex: "Seconde L", "Terminale S"
  jour: 'LUNDI' | 'MARDI' | 'MERCREDI' | 'JEUDI' | 'VENDREDI' | 'SAMEDI';
  heure_debut: string; // HH:MM
  heure_fin: string; // HH:MM
  salle: string;
}

export interface Conge {
  id: string;
  personnelId: string;
  nomComplet: string;
  date_debut: string; // YYYY-MM-DD
  date_fin: string; // YYYY-MM-DD
  type: 'ANNUEL' | 'MALADIE' | 'MATERNITE' | 'SABBATIQUE' | 'SANS_SOLDE';
  motif: string;
  statut: 'EN_ATTENTE' | 'APPROUVE' | 'REFUSE';
  solde_pris: number; // Nombre de jours
}

export interface Activite {
  id: string;
  qui: string; // Nom de l'utilisateur ou ID
  role: string;
  quand: string; // Date-Time ISO
  action: string; // ex: "Ajout personnel", "Pointage", etc.
  details: string;
}

export interface Notification {
  id: string;
  titre: string;
  message: string;
  quand: string;
  rolesDestinataires: UserRole[];
  luPar: string[]; // Liste des IDs utilisateurs qui ont lu la notification
}

export interface Parametres {
  logo: string; // Base64 ou URL
  nomLycee: string;
  adresseLycee: string;
  telLycee: string;
  emailLycee: string;
  devise: string;
  anneeScolaire: string;
}

export interface DashboardStats {
  totalPersonnel: number;
  presentsAujourdhui: number;
  absentsAujourdhui: number;
  congesActuels: number;
  retardsAujourdhui: number;
  departementStats: { name: string; count: number }[];
  absenceMensuelle: { mois: string; count: number }[];
}
