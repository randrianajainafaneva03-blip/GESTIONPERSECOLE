/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Users, CheckCircle2, Clock, CalendarDays, UserCheck, 
  MapPin, AlertOctagon, TrendingUp 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, 
  LineChart, Line 
} from 'recharts';
import { Presence } from '../types';

export function Dashboard({ onOpenClockin }: { onOpenClockin: () => void }) {
  const { stats, token, user } = useAuth();
  const [recentPresences, setRecentPresences] = useState<Presence[]>([]);

  const fetchRecentPresences = async () => {
    try {
      const res = await fetch('/api/presences', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = (await res.json()) as Presence[];
        // On ne garde que les 5 plus récents
        setRecentPresences(data.slice(0, 5));
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchRecentPresences();
    const interval = setInterval(fetchRecentPresences, 5000);
    return () => clearInterval(interval);
  }, [token]);

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center p-20 gap-3">
        <div className="w-10 h-10 border-4 border-blue-905 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-bold">Chargement des données du lycée...</span>
      </div>
    );
  }

  // Couleurs pour le diagramme circulaire des départements
  const COLORS = ['#1E3A8A', '#0284C7', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  const countUnreadNotif = stats.absentsAujourdhui + stats.retardsAujourdhui;

  return (
    <div className="flex flex-col gap-8">
      
      {/* Bannière de Bienvenue */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-950 p-6 rounded-2xl text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md shadow-blue-550/10">
        <div className="flex flex-col gap-1 items-start text-left">
          <h2 className="text-base font-extrabold tracking-tight">Bonjour, {user?.name} !</h2>
          <p className="text-[11px] text-blue-200 font-medium">
            Bienvenue sur le portail de pilotage du personnel du Lycée Raombana. Retrouvez en direct l'état des présences scolaires.
          </p>
        </div>
        {user?.personnelId && (
          <button
            onClick={onOpenClockin}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 font-bold text-xs rounded-xl flex items-center gap-2 shadow-lg transition-colors"
          >
            <UserCheck className="w-4 h-4" />
            <span>Pointer Présence Aujourd'hui</span>
          </button>
        )}
      </div>

      {/* Cartes KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1 : Effectif Actif */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1 items-start">
            <span className="text-[10px] font-bold text-slate-400 tracking-wide">EFFECTIF TOTAL</span>
            <span className="text-xl font-black text-slate-800">{stats.totalPersonnel}</span>
            <span className="text-[9px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full font-mono font-bold mt-1">Membres Actifs</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-900">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 2 : Présents */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1 items-start">
            <span className="text-[10px] font-bold text-slate-400 tracking-wide">PRÉSENTS AUJOURD'HUI</span>
            <span className="text-xl font-black text-slate-800">{stats.presentsAujourdhui}</span>
            <span className="text-[9px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold mt-1">À l'épreuve</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 3 : Retards */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1 items-start">
            <span className="text-[10px] font-bold text-slate-400 tracking-wide">RETARDS CONSTATÉS</span>
            <span className="text-xl font-black text-slate-800">{stats.retardsAujourdhui}</span>
            <span className="text-[9px] text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full font-bold mt-1">Requis vérification</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* KPI 4 : Absents & Congés */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
          <div className="flex flex-col gap-1 items-start">
            <span className="text-[10px] font-bold text-slate-400 tracking-wide">CONGÉS ET INACTIFS</span>
            <span className="text-xl font-black text-slate-800">{stats.congesActuels + stats.absentsAujourdhui}</span>
            <span className="text-[9px] text-blue-900 bg-blue-55 px-2 py-0.5 rounded-full font-bold mt-1">Congés/Absences</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-900">
            <CalendarDays className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Graphiques analytiques */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graphique 1 : Clustered Bar d'absences mensuelles */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 flex flex-col gap-4 lg:col-span-2 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xs font-extrabold text-slate-800 text-left">Fréquentation et Absences Mensuelles</span>
              <span className="text-[10px] text-slate-400 font-sans text-left">Suivi global cumulé par mois des déclarations</span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-blue-900 font-bold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Année 2025/2026</span>
            </div>
          </div>
          <div className="w-full h-64 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.absenceMensuelle} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="mois" stroke="#94A3B8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={9} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '8px', fontSize: '11px' }}
                />
                <Bar dataKey="count" fill="#1E3A8A" radius={[4, 4, 0, 0]} name="Absences" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Graphique 2 : Pie d'effectifs par département */}
        <div className="bg-white border border-slate-100 rounded-xl p-5 flex flex-col gap-4 shadow-xs">
          <span className="text-xs font-extrabold text-slate-800 text-left">Répartition par Département</span>
          <span className="text-[10px] text-slate-400 font-sans text-left mt-[-10px]">Composition par matière d'enseignants</span>
          <div className="w-full h-44 flex items-center justify-center mt-2 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.departementStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="count"
                >
                  {stats.departementStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: '10px' }} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Légende absolue simplifiée */}
            <div className="absolute inset-0 flex items-center justify-center mt-[-5px]">
              <div className="flex flex-col items-center">
                <span className="text-xs font-black text-slate-800">{stats.totalPersonnel}</span>
                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest">PROF.</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 mt-2">
            {stats.departementStats.map((dept, index) => (
              <div key={dept.name} className="flex items-center gap-1.5">
                <span 
                  className="w-2.5 h-2.5 rounded-full shrink-0" 
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-[9px] font-semibold text-slate-600 truncate">{dept.name} ({dept.count})</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Pointages Récents */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 flex flex-col gap-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <h3 className="text-xs font-extrabold text-slate-800 text-left">Activité de Pointage en Direct</h3>
            <span className="text-[10px] text-slate-400 font-sans text-left">5 dernières présences enregistrées ce jour</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Serveur d'enregistrement actif</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Photo</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Membre du Personnel</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Heure Pointage</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut</th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Note d'Arrivée</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-medium">
              {recentPresences.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Aucun membre du personnel n'a encore pointé de présence ce jour.
                  </td>
                </tr>
              ) : (
                recentPresences.map((pres) => (
                  <tr key={pres.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      {pres.photo ? (
                        <img
                          src={pres.photo}
                          alt="FaceID Pointage"
                          className="w-9 h-9 rounded-lg object-cover ring-2 ring-slate-100 hover:scale-250 transition-all cursor-zoom-in relative z-20"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] text-slate-400 font-mono font-bold">
                          F-ID
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800 text-left">
                      {pres.nomComplet}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-600 text-left">
                      {pres.heure}
                    </td>
                    <td className="py-3 px-4 text-left">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold ${
                        pres.statut === 'PRESENT'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {pres.statut === 'PRESENT' ? 'Présent' : 'En Retard'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-xs truncate text-left">
                      {pres.note || '-'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
