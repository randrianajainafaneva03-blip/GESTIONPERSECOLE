/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Presence } from '../types';
import { Clock, Search, Filter, Camera, AlignLeft, CheckSquare } from 'lucide-react';

export function Presences({ onOpenClockin }: { onOpenClockin: () => void }) {
  const { token, user } = useAuth();
  const [presences, setPresences] = useState<Presence[]>([]);
  const [search, setSearch] = useState('');
  const [statutFilter, setStatutFilter] = useState('TOUS');
  const [loading, setLoading] = useState(true);

  const fetchPresences = async () => {
    try {
      const res = await fetch('/api/presences', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setPresences(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPresences();
    const interval = setInterval(fetchPresences, 6000);
    return () => clearInterval(interval);
  }, [token]);

  const filteredPresences = presences.filter(p => {
    const term = search.toLowerCase();
    const matchesSearch = p.nomComplet.toLowerCase().includes(term) || (p.note && p.note.toLowerCase().includes(term));
    const matchesStatut = statutFilter === 'TOUS' || p.statut === statutFilter;
    return matchesSearch && matchesStatut;
  });

  const getStatutBadge = (s: string) => {
    switch (s) {
      case 'PRESENT': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'RETARD': return 'bg-amber-50 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Barre de Filtres */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-100 rounded-xl p-4 shadow-xs">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher par nom de personnel..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-300 outline-none"
            />
          </div>

          <select
            value={statutFilter}
            onChange={(e) => setStatutFilter(e.target.value)}
            className="w-full sm:w-48 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="TOUS">Tous les États</option>
            <option value="PRESENT">À l'heure (Présent)</option>
            <option value="RETARD">En Retard</option>
          </select>
        </div>

        {user?.personnelId && (
          <button
            onClick={onOpenClockin}
            className="flex items-center gap-2 bg-emerald-600 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-emerald-505 transition-all shadow-sm w-fit shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span>Prendre mon FaceID</span>
          </button>
        )}
      </div>

      {/* Registre des Pointages */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-50 pb-3 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-blue-900" />
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-tight">Registre Journalier de Présence</h3>
          </div>
          <span className="text-[9px] font-bold bg-slate-50 text-slate-500 border rounded-full px-2.5 py-0.5">
            {filteredPresences.length} pointages enregistrés
          </span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 font-bold">Récupération du registre de présence...</div>
        ) : filteredPresences.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Aucune ligne de pointage enregistrée aujourd'hui.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Instantané webcam</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Membre du personnel</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Date</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Heure</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut ponctualité</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Observations / Motif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-705">
                {filteredPresences.map((pres) => (
                  <tr key={pres.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4">
                      {pres.photo ? (
                        <img
                          src={pres.photo}
                          alt="FaceID Pointage"
                          className="w-10 h-10 rounded-lg object-cover ring-2 ring-slate-100 shadow-xs hover:scale-250 transition-all cursor-zoom-in relative z-20"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] text-slate-400 font-mono font-bold">
                          F-ID
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-800 text-left">
                      {pres.nomComplet}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-500 text-left">
                      {pres.date}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-650 text-left">
                      {pres.heure}
                    </td>
                    <td className="py-3 px-4 text-left">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold border ${getStatutBadge(pres.statut)}`}>
                        {pres.statut === 'PRESENT' ? 'Présent (À l\'heure)' : 'En Retard'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-sm truncate text-left font-medium">
                      {pres.note || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
