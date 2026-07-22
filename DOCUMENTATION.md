# Documentation du Système de Gestion du Personnel - Lycée Raombana

Ce document présente l'architecture, la structure des fichiers, le guide de test, le manuel d'utilisation et le flux des données du système d'information du lycée.

---

## 1. Structure Professionnelle des Fichiers (Architecture MVC + Services)

L'application a été entièrement restructurée du côté serveur pour éliminer le fichier monolithique unique et adopter une architecture multicouche en couches étanches (**M**odel-**V**iew-**C**ontroller + **S**ervices).

Voici l'arborescence complète et organisée de la partie Backend :

```text
/
├── server.ts                       # Point d'entrée principal du serveur Express et de la passerelle Vite
├── server/
│   ├── db.ts                       # Émulateur de base de données persistante (JSON sur disque)
│   ├── middlewares/
│   │   └── auth.ts                 # Middleware d'authentification JWT et contrôle d'accès basé sur les rôles (RBAC)
│   ├── models/                     # --- COUCHE MODÈLES (Gestion directe de l'état/Données) ---
│   │   ├── user.model.ts           # Requêtes et persistances des comptes utilisateurs
│   │   ├── personnel.model.ts      # Requêtes et persistence des membres du personnel
│   │   ├── presence.model.ts       # Enregistrement et filtrage des pointages (Présences/Retards)
│   │   ├── absence.model.ts        # Enregistrement et modification des absences
│   │   ├── remplacement.model.ts   # Planification et validation des remplacements
│   │   ├── emploiTemps.model.ts    # Gestion des créneaux de cours programmés et vérification des conflits
│   │   ├── conge.model.ts          # Suivi des congés et des soldes restants
│   │   ├── activite.model.ts       # Journalisation des activités d'audit
│   │   ├── notification.model.ts   # Suivi des notifications système lues / non lues
│   │   └── parametres.model.ts     # Configuration générale du lycée d'exercice
│   │
│   ├── services/                   # --- COUCHE SERVICES (Logique métier et validation logicielle) ---
│   │   ├── auth.service.ts         # Vérifications bcrypt, génération JWT, changements de mot de passe
│   │   ├── personnel.service.ts    # Création de personnel + injection automatique de compte par défaut
│   │   ├── presence.service.ts     # Calcul des retards (seuil 08h05), blocage des doublons de pointage du jour
│   │   ├── absence.service.ts      # Gestion des demandes et déclenchement d'alertes aux superviseurs
│   │   ├── remplacement.service.ts # Algorithme de recommandation d'enseignants libres du même département
│   │   ├── emploiTemps.service.ts  # Validation stricte anti-conflit (enseignant occupé / salle occupée)
│   │   ├── conge.service.ts        # Validation de solde annuel disponible (max 30 jours) avant soumission
│   │   ├── activite.service.ts     # Lecture de l'historique d'audit
│   │   ├── notification.service.ts # Routage sélectif et acquittement des alertes par ID utilisateur
│   │   └── parametres.service.ts   # Gestion de la configuration globale et déclenchement des sauvegardes
│   │
│   └── controllers/                # --- COUCHE CONTRÔLEURS (Gestion des requêtes HTTP et réponses) ---
│       ├── auth.controller.ts      # endpoints d'authentification (/api/auth/*)
│       ├── personnel.controller.ts # endpoints d'administration du personnel (/api/personnel/*)
│       ├── presence.controller.ts  # endpoints de pointage et webcam (/api/presences/*)
│       ├── absence.controller.ts   # endpoints de déclarations d'absence (/api/absences/*)
│       ├── remplacement.controller.ts # endpoints de gestion des suppléances (/api/remplacements/*)
│       ├── emploiTemps.controller.ts  # endpoints de l'emploi du temps (/api/emploi-temps/*)
│       ├── conge.controller.ts     # endpoints des demandes de congés (/api/conges/*)
│       ├── activite.controller.ts  # endpoints de l'historique d'activités (/api/activites/*)
│       ├── notification.controller.ts # endpoints de notifications personnalisées (/api/notifications/*)
│       ├── dashboard.controller.ts # analytics globales pour tableaux de bord (/api/dashboard/*)
│       ├── rapports.controller.ts  # génération des exports CSV encodés UTF-8 BOM pour Excel (/api/rapports/*)
│       └── parametres.controller.ts # configurations globales et sauvegardes de sécurité (/api/parametres/*)
└── src/                            # --- COUCHE FRONTEND (React + Vite + Tailwind CSS) ---
    ├── App.tsx                     # Gestion globale des routes clients et contexte d'authentification
    ├── types.ts                    # Définitions des types partagés (User, Personnel, Absence, etc.)
    ├── components/                 # Composants visuels génériques d'IU
    └── pages/                      # Vues principales de l'application (Dashboard, Activites, Parametres, etc.)
```

---

## 2. Procédure de Test après Téléchargement

Pour tester l'application localement sur votre ordinateur, suivez les étapes suivantes dans votre terminal :

### Étape A : Extraction et Installation des Dépendances
1. Extrayez l'archive ZIP téléchargée dans un dossier de votre choix.
2. Ouvrez un terminal dans la racine du dossier extrait.
3. Installez l'ensemble des dépendances requises (Frontend & Backend) :
   ```bash
   npm install
   ```

### Étape B : Lancement de l'Environnement de Développement
1. Démarrez le serveur de développement Express combiné à Vite :
   ```bash
   npm run dev
   ```
2. Ouvrez votre navigateur internet sur l'adresse : [http://localhost:3000](http://localhost:3000)
3. Vous pouvez à présent interagir directement avec l'application.

### Étape C : Compilation de Production et Démarrage Standalone
Pour simuler l'environnement de production optimisé sur votre serveur :
1. Compilez les fichiers static du frontend via Vite et assemblez l'entrypoint Node.js sous un format performant :
   ```bash
   npm run build
   ```
2. Lancez le serveur optimisé :
   ```bash
   npm run start
   ```

### Comptes d'accès par défaut pour les tests :
* **Administrateur** : Identifiant `admin` | Mot de passe : `admin123`
* **Proviseur** : Identifiant `proviseur` | Mot de passe : `proviseur123`
* **Surveillant Général** : Identifiant `surveillant` | Mot de passe : `surveillant123`
* **Enseignant** : Utilisé via le matricule rattaché à l'enseignant créé, ou via le mot de passe par défaut `enseignant123` lors de l'ajout d'une nouvelle personne.

---

## 3. Manuel d'Utilisation de l'Application

L'application repose sur un système de Contrôle d'Accès par Rôles (**RBAC**). Les fonctionnalités varient selon le profil connecté :

### A. Rôle ADMINISTRATEUR
L'Administrateur possède le contrôle total sur la technique et la sécurité de l'application :
1. **Gestion des Utilisateurs** : Il peut activer/désactiver des comptes et réinitialiser les mots de passe des utilisateurs égarés.
2. **Paramètres de l'Établissement** : Il configure les informations globales du collège/lycée (Adresse, Coordonnées, Nom du Proviseur).
3. **Audit d'Activité** : Il consulte le journal central d'audit qui enregistre chaque connexion, chaque modification de planning et chaque sauvegarde.
4. **Sauvegarde des Données** : Il déclenche des sauvegardes complètes en un clic depuis l'onglet Paramètres.

### B. Rôle PROVISEUR (La Direction)
Le Proviseur valide les flux organisationnels majeurs :
1. **Validation des Congés** : Il approuve ou refuse les demandes introduites par les enseignants en vérifiant le solde de congés restant (restreint à un droit maximal de 30 jours par an).
2. **Validation des Remplacements** : Il valide définitivement les propositions de suppléance des enseignants faites par les surveillants.
3. **Indicateurs clés de performance** : Visualise les graphiques des absences cumulées par mois et la répartition du personnel enseignant par discipline.

### C. Rôle SURVEILLANT GÉNÉRAL
Le Surveillant se concentre sur l'opérationnel quotidien :
1. **Contrôle des Présences (Pointage)** : Il accède au tableau de bord des pointages webcam en temps réel pour traquer les absences non signalées.
2. **Planification de l'Emploi du Temps** : Il attribue les cours de la semaine. Le moteur lui refuse tout doublon (par exemple, si une salle ou un enseignant est déjà planifié sur la même plage horaire).
3. **Organisation des Remplacements** : Lorsqu'un enseignant est absent, le système lui recommande automatiquement les confrères du même département de cours libres à ce moment-là pour lui proposer de le remplacer.

### D. Rôle ENSEIGNANT
L'enseignant dispose d'un espace personnel de travail :
1. **Pointage Webcam Géolocalisé** : Chaque matin, il confirme sa présence depuis sa webcam. Un cliché instantané sécurisé est capturé. S'il pointe après 08h05, il est automatiquement enregistré comme *Retard* et ses responsables reçoivent une notification d'alerte.
2. **Demandes de Congé / Absence** : Il introduit ses demandes de congé ou justifie ses absences en déposant un motif clair.
3. **Consultation Individuelle** : Il vérifie son solde restant de congé de l'année courante ou consulte son emploi du temps individuel de la semaine.

---

## 4. Flux de Données du Système (Data Flow)

Le système utilise une architecture descendante et bidirectionnelle hautement sécurisée pour assurer la fiabilité des échanges client-serveur :

```text
[ interface UTILISATEUR ] (Réactions React, États locaux, Soumissions Forms)
       │         ▲
       │         │ (Appels API Fetch asynchrones, En tête Authorization JWT)
       ▼         │
[ COUCHE ROUTES (Routes Express /api/*) ]
       │         ▲
       │         │ (Vérification du Token JWT crypté, validations RBAC des rôles)
       ▼         │
[ COUCHE CONTRÔLEURS (Controllers Express) ]
       │         ▲
       │         │ (Analyse et extraction des variables sanitaires req.body & req.params)
       ▼         │
[ COUCHE SERVICES (Logique Métier de l'Application) ]
       │         ▲
       │         │ (Calculs de compatibilité, détection anti-conflit horaires, hachage Bcrypt)
       ▼         │
[ COUCHE MODÈLES (Gestionnaires d'Objets ORM / JSON) ]
       │         ▲
       │         │ (Application des modifications d'état et filtres structures sur les listes)
       ▼         │
[ BASE DE DONNÉES ] (Fichier local db.json, Transactions atomiques d'écriture synchrone)
```

### Exemple de cycle d'enregistrement d'une Présence :
1. **L'enseignant appuie** sur le bouton "Enregistrer mon Pointage" (Frontend). Le composant capture le flux webcam base64 et appelle `POST /api/presences/pointer` avec le token JWT.
2. **Le routeur intercepte**, appelle `authenticateToken` qui valide que l'enseignant est authentique et extrait son `personnelId` du JWT.
3. **Le contrôleur de présence** reçoit la requête structurée et appelle le service `PresenceService.submitPointage()`.
4. **Le service de présence** applique les règles métier : il verifie l'unicité du pointage du jour, compare l'heure courante à la règle de retard (08h05), génère une notification urgente pour les directeurs si l'heure est dépassée, et prépare le nouvel enregistrement.
5. **Le modèle de présence** insère la structure dans le registre physique central, déclenche `dbInstance.save()` pour le persisté instantanément sous format JSON lisible, puis retourne l'objet final vers le contrôleur pour afficher un pop-up de succès animé en vert sur l'écran du navigateur.
