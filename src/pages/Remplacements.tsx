/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Remplacement, Personnel } from '../types';
import { RefreshCw, Check, X, PlusCircle, AlertCircle, HelpCircle, Link2 } from 'lucide-react';

export function Remplacements() {
  const { user, token, refreshData } = useAuth();
  const [remplacements, setRemplacements] = useState<Remplacement[]>([]);
  const [personnels, setPersonnels] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [absentTeacherId, setAbsentTeacherId] = useState('');
  const [remplacantId, setRemplacantId] = useState('');
  const [matiere, setMatiere] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  // Recommendations state
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loadingRecommends, setLoadingRecommends] = useState(false);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [rRes, pRes] = await Promise.all([
        fetch('/api/remplacements', { headers }),
        fetch('/api/personnel', { headers })
      ]);

      if (rRes.ok) setRemplacements(await rRes.json());
      if (pRes.ok) setPersonnels(await pRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Rechercher des candidats compatibles (Même département)
  const getCompatibilityRecommendations = async (id: string) => {
    if (!id) return;
    setLoadingRecommends(true);
    try {
      const res = await fetch('/api/remplacements/recommander', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ enseignantAbsentId: id, date })
      });
      if (res.ok) {
        const data = await res.json();
        setRecommendations(data.confreres_recommandes || []);
        if (data.confreres_recommandes?.length > 0) {
          // Autoselect first match
          setRemplacantId(data.confreres_recommandes[0].id);
        } else {
          setRemplacantId('');
        }
      }
    } catch {
      console.error("Impossible de récupérer les recommandations ");
    } finally {
      setLoadingRecommends(false);
    }
  };

  // Déclencher matchmaking lorsque l'enseignant absent change
  useEffect(() => {
    if (absentTeacherId) {
      getCompatibilityRecommendations(absentTeacherId);
      // Pré-remplir la matière de l'enseignant absent
      const teacher = personnels.find(p => p.id === absentTeacherId);
      if (teacher) {
        setMatiere(teacher.fonction.replace("Enseignant de ", "") || "Cours Général");
      }
    } else {
      setRecommendations([]);
    }
  }, [absentTeacherId]);

  // Assigner le cours de substitution
  const handleAssignRemplacement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!absentTeacherId || !remplacantId || !matiere || !date) {
      alert("Veuillez sélectionner un enseignant absent, un remplaçant et une matière.");
      return;
    }

    try {
      const res = await fetch('/api/remplacements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          enseignant_absent_id: absentTeacherId,
          remplacant_id: remplacantId,
          matiere,
          date
        })
      });

      if (res.ok) {
        alert("Remplacement programmé et notifié avec succès !");
        setShowAssignModal(false);
        fetchData();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Erreur de création du remplacement.");
      }
    } catch {
      alert("Erreur de communication.");
    }
  };

  // Mettre à jour le statut (Valider/Refuser) par PROVISEUR/ADMIN
  const handleUpdateStatus = async (id: string, statut: 'VALIDE' | 'REFUSE') => {
    try {
      const res = await fetch(`/api/remplacements/${id}/statut`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ statut })
      });

      if (res.ok) {
        alert(`Le remplacement a été ${statut === 'VALIDE' ? 'validé' : 'refusé'}.`);
        fetchData();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Une erreur est survenue.");
      }
    } catch {
      alert("Erreur de connexion.");
    }
  };

  const getStatusBadgeClass = (s: string) => {
    switch (s) {
      case 'PROPOSE': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'VALIDE': return 'bg-emerald-50 text-emerald-700 border-emerald-250 font-bold';
      case 'REFUSE': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const canApprove = ['ADMIN', 'PROVISEUR'].includes(user?.role || '');

  return (
    <div className="flex flex-col gap-6">
      
      {/* Entête d'action */}
      <div className="flex items-center justify-between bg-white border border-slate-100 rounded-xl p-4 shadow-xs">
        <div className="flex flex-col items-start gap-0.5">
          <span className="text-xs font-extrabold text-slate-800">Substitution du Personnel</span>
          <p className="text-[10px] text-slate-400">Algorithme d'affectation automatique de suppléants complémentaires</p>
        </div>

        {canApprove && (
          <button
            onClick={() => {
              setAbsentTeacherId(personnels[0]?.id || '');
              setRemplacantId('');
              setMatiere('');
              setDate(new Date().toISOString().split('T')[0]);
              setShowAssignModal(true);
            }}
            className="flex items-center gap-2 bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-all shadow-sm shadow-blue-200"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Associer un Suppléant</span>
          </button>
        )}
      </div>

      {/* Grille Historique */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs">
        <h3 className="text-xs font-extrabold text-slate-800 text-left mb-4">Registre des Substitutions & Remplacements</h3>

        {loading ? (
          <div className="text-center py-12 text-slate-500 font-bold">Planification en cours de lecture...</div>
        ) : remplacements.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Aucun remplacement programmé pour l'année scolaire en cours.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enseignant Absent</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Matière / Cours</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date planifiée</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enseignant Suppléant</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut Décisionnel</th>
                  {canApprove && (
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                {remplacements.map((remp) => (
                  <tr key={remp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-800 text-left">
                      {remp.nom_absent}
                    </td>
                    <td className="py-4 px-4 text-left font-mono text-[10px] text-slate-500">
                      {remp.matiere}
                    </td>
                    <td className="py-4 px-4 text-left text-slate-650 font-sans">
                      {new Date(remp.date).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="py-4 px-4 text-left font-bold text-blue-900 flex items-center gap-1">
                      <Link2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span>{remp.nom_remplacant}</span>
                    </td>
                    <td className="py-4 px-4 text-left">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold border ${getStatusBadgeClass(remp.statut)}`}>
                        {remp.statut}
                      </span>
                    </td>
                    
                    {canApprove && (
                      <td className="py-4 px-4 text-center">
                        {remp.statut === 'PROPOSE' ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleUpdateStatus(remp.id, 'VALIDE')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[9px] rounded-md transition-colors"
                              title="Valider la suppléance"
                            >
                              Valider
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(remp.id, 'REFUSE')}
                              className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white font-bold text-[9px] rounded-md transition-colors"
                              title="Refuser"
                            >
                              Refuser
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">Classé</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODALE D'ASSIGNATION DIRECTE */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl flex flex-col border border-slate-100 overflow-hidden">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-black text-slate-800">Affectation de suppléance</span>
              <button onClick={() => setShowAssignModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAssignRemplacement} className="p-6 flex flex-col gap-4 text-xs font-medium text-left">
              
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Choisir Enseignant Absent*</label>
                <select
                  value={absentTeacherId}
                  onChange={(e) => setAbsentTeacherId(e.target.value)}
                  className="border border-slate-200 rounded-lg p-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-150"
                >
                  <option value="">-- Sélectionner l'enseignant absent --</option>
                  {personnels.map(p => (
                    <option key={p.id} value={p.id}>{p.nom} {p.prenom} ({p.fonction})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500 font-sans">Date prévue du cours*</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>

              {/* Résultats du Matchmaking de même discipline */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-emerald-800 bg-emerald-50 w-fit px-2 py-0.5 rounded-sm flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>CANDIDATS RECOMMANDÉS (MÊME DISCIPLINE)</span>
                </label>
                
                {absentTeacherId ? (
                  loadingRecommends ? (
                    <span className="text-[10px] text-slate-400 italic">Recherche d'enseignants disponibles de la même matière...</span>
                  ) : recommendations.length === 0 ? (
                    <div className="p-3 bg-red-50 text-red-700 rounded-lg text-[10px] flex items-center gap-2">
                      <HelpCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>Aucun enseignant du même département actif disponible. Choix libre requis.</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto border border-emerald-100 p-2 rounded-lg bg-emerald-50/10">
                      {recommendations.map(r => (
                        <label
                          key={r.id}
                          className={`flex items-center justify-between p-2 rounded border cursor-pointer transition-colors ${
                            remplacantId === r.id
                              ? 'bg-blue-50/40 border-blue-200 text-blue-900 font-bold'
                              : 'bg-white border-slate-100 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="radio"
                              name="remplacantSelect"
                              checked={remplacantId === r.id}
                              onChange={() => setRemplacantId(r.id)}
                            />
                            <span className="text-[10px] truncate max-w-[140px]">{r.nomComplet}</span>
                          </div>
                          <span className="text-[8px] bg-emerald-100 text-emerald-700 font-mono font-bold px-1 rounded">Score: 100%</span>
                        </label>
                      ))}
                    </div>
                  )
                ) : (
                  <span className="text-[10px] text-slate-400">Veuillez sélectionner l'enseignant absent pour démarrer le matchmaking.</span>
                )}
              </div>

              {/* Si aucun recommandé, choix libre parmi tout le personnel actif */}
              {!recommendations.length && (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Choisir Suppléant (Alternatif)</label>
                  <select
                    value={remplacantId}
                    onChange={(e) => setRemplacantId(e.target.value)}
                    className="border border-slate-200 rounded-lg p-2 bg-white outline-none focus:ring-2 focus:ring-blue-150"
                  >
                    <option value="">-- Choisir un enseignant libre --</option>
                    {personnels
                      .filter(p => p.id !== absentTeacherId)
                      .map(p => (
                        <option key={p.id} value={p.id}>{p.nom} {p.prenom} ({p.fonction})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Matière de suppléance*</label>
                <input
                  type="text"
                  value={matiere}
                  onChange={(e) => setMatiere(e.target.value)}
                  required
                  placeholder="ex: Mathématiques Seconde L"
                  className="border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2 rounded-xl mt-4">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="flex-1 py-1.5 border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  disabled={!remplacantId}
                  className={`flex-1 py-1.5 font-bold rounded-lg text-white ${
                    remplacantId ? 'bg-blue-900 hover:bg-blue-800' : 'bg-slate-300 cursor-not-allowed'
                  }`}
                >
                  Associer suppléant
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
