import { Response } from 'express';
import { PresenceModel } from '../models/presence.model';
import { AbsenceModel } from '../models/absence.model';
import { CongeModel } from '../models/conge.model';
import { AuthenticatedRequest } from '../middlewares/auth';

const generateCSV = (header: string[], rows: string[][]): string => {
  const csvContent = [
    header.join(';'),
    ...rows.map(r => r.map(cell => `"${(cell || '').replace(/"/g, '""')}"`).join(';'))
  ].join('\n');
  return '\uFEFF' + csvContent;
};

export class RapportsController {
  static excelPresences(req: AuthenticatedRequest, res: Response) {
    try {
      const records = PresenceModel.getAll();
      const headers = ['ID', 'Personnel ID', 'Nom Complet', 'Date', 'Heure', 'Statut', 'Observations'];
      const rows = records.map(p => [
        p.id, p.personnelId, p.nomComplet, p.date, p.heure, p.statut, p.note || ''
      ]);

      const csvBinary = generateCSV(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=Rapport_Presences_Lycee_Raombana.csv');
      res.status(200).send(csvBinary);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static excelAbsences(req: AuthenticatedRequest, res: Response) {
    try {
      const records = AbsenceModel.getAll();
      const headers = ['ID', 'Personnel ID', 'Nom Complet', 'Département', 'Date Début', 'Date Fin', 'Motif', 'Statut'];
      const rows = records.map(a => [
        a.id, a.personnelId, a.nomComplet, a.departement, a.date_debut, a.date_fin, a.motif, a.statut
      ]);

      const csvBinary = generateCSV(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=Rapport_Absences_Lycee_Raombana.csv');
      res.status(200).send(csvBinary);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }

  static excelConges(req: AuthenticatedRequest, res: Response) {
    try {
      const records = CongeModel.getAll();
      const headers = ['ID', 'Personnel ID', 'Nom Complet', 'Date Début', 'Date Fin', 'Type Congé', 'Motif', 'Statut', 'Jours Pris'];
      const rows = records.map(c => [
        c.id, c.personnelId, c.nomComplet, c.date_debut, c.date_fin, c.type, c.motif, c.statut, c.solde_pris.toString()
      ]);

      const csvBinary = generateCSV(headers, rows);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename=Rapport_Conges_Lycee_Raombana.csv');
      res.status(200).send(csvBinary);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  }
}
