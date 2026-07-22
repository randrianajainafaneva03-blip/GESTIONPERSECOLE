/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Conge, Personnel } from '../types';
import { CalendarDays, CheckCircle2, ShieldOff, PlusCircle, Check, X, ShieldAlert } from 'lucide-react';

export function Conges() {
  const { user, token, refreshData } = useAuth();
  const [conges, setConges] = useState<Conge[]>([]);
  const [personnels, setPersonnels] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);

  // Solde state
  const [solde, setSolde] = useState({
    totalOctroye: 30,
    totalPris: 0,
    totalRestant: 30
  });

  // Demande form
  const [showFormModal, setShowFormModal] = useState(false);
  const [formData, setFormData] = useState({
    personnelId: '',
    date_debut: new Date().toISOString().split('T')[0],
    date_fin: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
    type: 'ANNUEL' as any,
    motif: ''
  });

  const fetchDataAndSolde = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [cRes, pRes] = await Promise.all([
        fetch('/api/conges', { headers }),
        fetch('/api/personnel', { headers })
      ]);

      if (cRes.ok) setConges(await cRes.json());
      if (pRes.ok) {
        const list = await pRes.json() as Personnel[];
        setPersonnels(list);
        if (list.length > 0 && !formData.personnelId) {
          setFormData(prev => ({ ...prev, personnelId: list[0].id }));
        }
      }

      // Si c'est un enseignant, lire son solde de congé personnel
      const targetId = user?.personnelId;
      if (targetId) {
        const sRes = await fetch(`/api/conges/solde/${targetId}`, { headers });
        if (sRes.ok) setSolde(await sRes.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDataAndSolde();
  }, [token, user]);

  // Déclencher recalcul du solde d'un autre personnel sélectionné en mode Admin
  const handlePersonnelChangeInForm = async (pId: string) => {
    setFormData(prev => ({ ...prev, personnelId: pId }));
    try {
      const res = await fetch(`/api/conges/solde/${pId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) setSolde(await res.json());
    } catch (e) {
      console.error(e);
    }
  };

  // Soumission demande de congé
  const handleRequestConge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.motif || !formData.date_debut || !formData.date_fin) {
      alert("Tous les champs sont obligatoires.");
      return;
    }

    try {
      const res = await fetch('/api/conges', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          personnelId: user?.personnelId || formData.personnelId,
          date_debut: formData.date_debut,
          date_fin: formData.date_fin,
          type: formData.type,
          motif: formData.motif
        })
      });

      if (res.ok) {
        alert("Votre demande de congé a été déposée. En attente de validation.");
        setShowFormModal(false);
        fetchDataAndSolde();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Une erreur est survenue.");
      }
    } catch {
      alert("Erreur de liaison serveur.");
    }
  };

  // Traitement d'une demande par Proviseur / Admin
  const handleApproveOrRefuse = async (id: string, statut: 'APPROUVE' | 'REFUSE') => {
    try {
      const res = await fetch(`/api/conges/${id}/statut`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ statut })
      });

      if (res.ok) {
        alert(`Demande de congé marquée comme : ${statut === 'APPROUVE' ? 'Approuvée' : 'Refusée'}`);
        fetchDataAndSolde();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Une erreur est survenue.");
      }
    } catch {
      alert("Erreur réseau.");
    }
  };

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'EN_ATTENTE': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'APPROUVE': return 'bg-emerald-50 text-emerald-700 border-emerald-250';
      case 'REFUSE': return 'bg-rose-50 text-rose-700 border-rose-250';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const canApprove = ['ADMIN', 'PROVISEUR'].includes(user?.role || '');

  return (
    <div className="flex flex-col gap-6">
      
      {/* Affichage des soldes d'absence si Enseignant rattaché */}
      {user?.personnelId && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
            <div className="flex flex-col gap-1 items-start">
              <span className="text-[9px] font-bold text-slate-400 tracking-wider">OCTROYÉ ANNUELLEMENT</span>
              <span className="text-xl font-black text-slate-800">{solde.totalOctroye} Jours</span>
              <span className="text-[9px] text-slate-400 mt-1">Allocation légale de base</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-500">
              <CalendarDays className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
            <div className="flex flex-col gap-1 items-start">
              <span className="text-[9px] font-bold text-slate-405 tracking-wider">CONGÉS CONSOMMÉS</span>
              <span className="text-xl font-black text-blue-900">{solde.totalPris} Jours</span>
              <span className="text-[9px] text-emerald-500 font-bold mt-1">Approuvés à ce jour</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-900">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-xl p-5 flex items-center justify-between shadow-xs">
            <div className="flex flex-col gap-1 items-start">
              <span className="text-[9px] font-bold text-slate-400 tracking-wider">SOLDE RESTANT DISPO</span>
              <span className="text-xl font-black text-emerald-600">{solde.totalRestant} Jours</span>
              <span className="text-[9px] text-slate-550 font-bold mt-1">Disponibles de suite</span>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <PlusCircle className="w-5 h-5" />
            </div>
          </div>

        </div>
      )}

      {/* Barre d'action */}
      <div className="flex items-center justify-between bg-white border border-slate-100 rounded-xl p-4 shadow-xs">
        <div className="flex flex-col items-start gap-0.5">
          <span className="text-xs font-extrabold text-slate-800">Congés scolaires et académiques</span>
          <p className="text-[10px] text-slate-400">Suivi des absences planifiées d'enseignants</p>
        </div>

        <button
          onClick={() => {
            setFormData({
              personnelId: user?.personnelId || (personnels[0]?.id || ''),
              date_debut: new Date().toISOString().split('T')[0],
              date_fin: new Date(Date.now() + 5 * 24 * 3600 * 1000).toISOString().split('T')[0],
              type: 'ANNUEL',
              motif: ''
            });
            setShowFormModal(true);
          }}
          className="flex items-center gap-2 bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-all shadow-sm"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Demander un Congé</span>
        </button>
      </div>

      {/* Historique des congés */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs">
        <h3 className="text-xs font-extrabold text-slate-800 text-left mb-4 font-sans uppercase tracking-tight">Registre des Demandes de Congé</h3>

        {loading ? (
          <div className="text-center py-12 text-slate-500 font-bold">Récupération des données...</div>
        ) : conges.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Aucune demande de congé enregistrée dans la base.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Enseignant / Demandeur</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type Congé</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dates absence</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Durée</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Motifs évoqués</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut décisionnel</th>
                  {canApprove && (
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Décision</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-semibold text-slate-700">
                {conges.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-800 text-left">
                      {c.nomComplet}
                    </td>
                    <td className="py-4 px-4 text-left font-mono text-[10px] text-blue-900">
                      {c.type}
                    </td>
                    <td className="py-4 px-4 text-left font-sans text-slate-650">
                      Du {new Date(c.date_debut).toLocaleDateString()} au {new Date(c.date_fin).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-left text-slate-900 font-bold">
                      {c.solde_pris} jours
                    </td>
                    <td className="py-4 px-4 text-left text-slate-500 max-w-xs truncate" title={c.motif}>
                      {c.motif}
                    </td>
                    <td className="py-4 px-4 text-left">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-extrabold border ${getStatusBadge(c.statut)}`}>
                        {c.statut}
                      </span>
                    </td>

                    {/* Actions de validation */}
                    {canApprove && (
                      <td className="py-4 px-4">
                        {c.statut === 'EN_ATTENTE' ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleApproveOrRefuse(c.id, 'APPROUVE')}
                              className="p-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-black text-[9px] rounded-lg transition-colors"
                              title="Approuver la demande de congé"
                            >
                              Approuver
                            </button>
                            <button
                              onClick={() => handleApproveOrRefuse(c.id, 'REFUSE')}
                              className="p-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-800 font-black text-[9px] rounded-lg transition-colors"
                              title="Refuser"
                            >
                              Refuser
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">Fichée</span>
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

      {showFormModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl flex flex-col border border-slate-100 overflow-hidden">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-black text-slate-800">Introduire demande de congé</span>
              <button onClick={() => setShowFormModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestConge} className="p-6 flex flex-col gap-4 text-xs font-medium text-left">
              
              {!user?.personnelId ? (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Membre du personnel requérant*</label>
                  <select
                    value={formData.personnelId}
                    onChange={(e) => handlePersonnelChangeInForm(e.target.value)}
                    className="border border-slate-200 rounded-lg p-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-150"
                  >
                    {personnels.map(p => (
                      <option key={p.id} value={p.id}>{p.nom} {p.prenom} ({p.fonction})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 flex items-center justify-between">
                  <div className="flex flex-col items-start gap-0.5">
                    <span className="text-[9px] text-slate-400 font-bold uppercase">Solde Annuel Restant :</span>
                    <span className="text-xs font-extrabold text-slate-800 truncate">{user.name}</span>
                  </div>
                  <span className="text-xs bg-emerald-600 text-white font-extrabold px-3 py-1 rounded-full">{solde.totalRestant} jours</span>
                </div>
              )}

              <div className="flex flex-col gap-1 animate-in fade-in">
                <label className="text-[10px] font-bold text-slate-500">Typologie du Congé*</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                  className="border border-slate-200 rounded-lg p-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="ANNUEL">Annuel Consécutif</option>
                  <option value="MALADIE">Maladie (Nécessite Certificat)</option>
                  <option value="MATERNITE">Maternité / Paternité</option>
                  <option value="SABBATIQUE">Sabbatique de recherche</option>
                  <option value="SANS_SOLDE">Sans Solde administratif</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 font-sans">Date Début*</label>
                  <input
                    type="date"
                    value={formData.date_debut}
                    onChange={(e) => setFormData(prev => ({ ...prev, date_debut: e.target.value }))}
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500 font-sans">Date Fin Prévue*</label>
                  <input
                    type="date"
                    value={formData.date_fin}
                    onChange={(e) => setFormData(prev => ({ ...prev, date_fin: e.target.value }))}
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Description / Raison du départ*</label>
                <textarea
                  value={formData.motif}
                  onChange={(e) => setFormData(prev => ({ ...prev, motif: e.target.value }))}
                  required
                  placeholder="ex: Voyage familial, Formation pédagogique certifiée, etc."
                  rows={3}
                  className="border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                />
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2 rounded-xl mt-4">
                <button
                  type="button"
                  onClick={() => setShowFormModal(false)}
                  className="flex-1 py-1.5 border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-800"
                >
                  Soumettre Demande
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
