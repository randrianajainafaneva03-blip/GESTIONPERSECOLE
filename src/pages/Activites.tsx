/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Activite } from '../types';
import { Search, Database, FileText, ChevronRight, Filter } from 'lucide-react';

export function Activites() {
  const { token } = useAuth();
  const [logs, setLogs] = useState<Activite[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('TOUS');
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const res = await fetch('/api/activites', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setLogs(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 8000);
    return () => clearInterval(interval);
  }, [token]);

  const filteredLogs = logs.filter(log => {
    const term = search.toLowerCase();
    const matchesSearch = 
      log.qui.toLowerCase().includes(term) ||
      log.action.toLowerCase().includes(term) ||
      log.details.toLowerCase().includes(term);

    const matchesRole = roleFilter === 'TOUS' || log.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (r: string) => {
    switch (r) {
      case 'ADMIN': return 'bg-red-50 text-red-700 border-red-100';
      case 'PROVISEUR': return 'bg-blue-50 text-blue-700 border-blue-105';
      case 'SURVEILLANT': return 'bg-purple-50 text-purple-700 border-purple-105';
      case 'ENSEIGNANT': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'SYSTEM': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-50 text-slate-600';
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
              placeholder="Rechercher par acteur, action, mot clé..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-300 outline-none"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full sm:w-48 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="TOUS">Tous les Profils</option>
            <option value="ADMIN">Administrateur</option>
            <option value="PROVISEUR">Proviseur</option>
            <option value="SURVEILLANT">Surveillant Général</option>
            <option value="ENSEIGNANT">Enseignant</option>
            <option value="SYSTEM">Système interne</option>
          </select>
        </div>

        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 shrink-0 font-bold">
          <Database className="w-3.5 h-3.5 text-blue-900" />
          <span>Journal d'audit temps réel</span>
        </div>

      </div>

      {/* Registre d'audit */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-50 pb-3 mb-4">
          <div className="flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-900" />
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-tight">Registre Historique de Sécurité</h3>
          </div>
          <span className="text-[9px] font-bold bg-slate-50 text-slate-500 border rounded-full px-2.5 py-0.5">
            {filteredLogs.length} événements récents
          </span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 font-bold">Récupération des actions...</div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Aucun événement de sécurité ou audit trouvé.
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-slate-50 select-none">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="py-4 hover:bg-slate-50/20 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left"
              >
                <div className="flex items-start gap-3.5 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-slate-105 flex items-center justify-center shrink-0">
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                  
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-800">
                        {log.qui}
                      </span>
                      <span className={`text-[8px] font-mono font-bold border rounded px-1.5 py-0.2 mt-[-1px] leading-none ${getRoleBadge(log.role)}`}>
                        {log.role}
                      </span>
                      <span className="text-xs font-bold text-blue-950 font-sans">
                        {log.action}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-500 leading-relaxed font-medium">
                      {log.details}
                    </p>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 font-mono shrink-0 font-bold self-end sm:self-center bg-slate-50/50 px-2.5 py-1 rounded-sm border border-slate-100">
                  {new Date(log.quand).toLocaleString('fr-FR')}
                </div>

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
