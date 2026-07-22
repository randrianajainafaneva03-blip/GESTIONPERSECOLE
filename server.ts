/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Fichier d'entrée principal du Serveur Express Full Stack - Pers.Raombana
// Ce script initialise les routes API modulaires et intègre la passerelle Vite.

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Importation des routeurs modulaires
import authRouter from './server/routes/auth';
import personnelRouter from './server/routes/personnel';
import presencesRouter from './server/routes/presences';
import absencesRouter from './server/routes/absences';
import replacementsRouter from './server/routes/remplacements';
import emploiTempsRouter from './server/routes/emploiTemps';
import congesRouter from './server/routes/conges';
import activitesRouter from './server/routes/activites';
import notificationsRouter from './server/routes/notifications';
import dashboardRouter from './server/routes/dashboard';
import rapportsRouter from './server/routes/rapports';
import parametresRouter from './server/routes/parametres';

const PORT = 3000;

async function startServer() {
  const app = express();

  // Middleware pour parser les JSON à haute capacité (pour les uploads de photos webcam base64)
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // --- ENREGISTREMENT DES ROUTES API MODULAIRES ---
  app.use('/api/auth', authRouter);
  app.use('/api/personnel', personnelRouter);
  app.use('/api/presences', presencesRouter);
  app.use('/api/absences', absencesRouter);
  app.use('/api/remplacements', replacementsRouter);
  app.use('/api/emploi-temps', emploiTempsRouter);
  app.use('/api/conges', congesRouter);
  app.use('/api/activites', activitesRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/dashboard', dashboardRouter);
  app.use('/api/rapports', rapportsRouter);
  app.use('/api/parametres', parametresRouter);

  // --- CONFIGURATION VITE MIDDLEWARE (DEV vs PRODUCTION) ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`Serveur Pers.Raombana actif sur http://localhost:${PORT}`);
  });
}

startServer();
