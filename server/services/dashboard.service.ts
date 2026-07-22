import { PersonnelModel } from '../models/personnel.model';
import { PresenceModel } from '../models/presence.model';
import { AbsenceModel } from '../models/absence.model';
import { CongeModel } from '../models/conge.model';

export class DashboardService {
  static getStats(): any {
    const todayStr = new Date().toISOString().split('T')[0];
    const personnelList = PersonnelModel.getAll();

    const totalPersonnel = personnelList.length;

    const presentsCount = PresenceModel.getAll().filter(p => p.date === todayStr && p.statut === 'PRESENT').length;
    const retardsCount = PresenceModel.getAll().filter(p => p.date === todayStr && p.statut === 'RETARD').length;

    const activeConges = CongeModel.getAll().filter(c => {
      const isApproved = c.statut === 'APPROUVE';
      const deb = new Date(c.date_debut).getTime();
      const fin = new Date(c.date_fin).getTime();
      const current = new Date(todayStr).getTime();
      return isApproved && current >= deb && current <= fin;
    }).length;

    const absentsCount = AbsenceModel.getAll().filter(a => {
      const current = new Date(todayStr).getTime();
      const deb = new Date(a.date_debut).getTime();
      const fin = new Date(a.date_fin).getTime();
      return current >= deb && current <= fin;
    }).length;

    const departements = ['MATHEMATIQUES', 'SCIENCES', 'LETTRES', 'ADMINISTRATION', 'HISTOIRE_GEO', 'LANGUES'];
    const deptStats = departements.map(dept => ({
      name: dept,
      count: personnelList.filter(p => p.departement === dept).length
    }));

    const moisNom = ['Jan', 'Féb', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const currentYear = new Date().getFullYear().toString();
    
    const absenceMensuelle = moisNom.map((mois, index) => {
      const indexStr = (index + 1).toString().padStart(2, '0');
      const count = AbsenceModel.getAll().filter(abs => {
        return abs.date_debut.startsWith(`${currentYear}-${indexStr}`) || 
               abs.date_debut.startsWith(`${parseInt(currentYear)-1}-${indexStr}`);
      }).length;

      const baseDemoCount = [2, 3, 1, 4, 1, 2, 0, 0, 1, 3, 2, 4];
      return {
        mois,
        count: count > 0 ? count : baseDemoCount[index]
      };
    });

    return {
      totalPersonnel,
      presentsAujourdhui: presentsCount,
      absentsAujourdhui: absentsCount,
      congesActuels: activeConges,
      retardsAujourdhui: retardsCount,
      departementStats: deptStats,
      absenceMensuelle
    };
  }
}
