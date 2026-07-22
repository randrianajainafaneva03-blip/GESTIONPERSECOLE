/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Absence, Personnel } from '../types';
import { 
  AlertTriangle, Check, CheckCircle2, ShieldAlert, 
  Trash2, Plus, Calendar, FileText, Search, Filter, X 
} from 'lucide-react';

export function Absences() {
  const { user, token, refreshData } = useAuth();
  const [absences, setAbsences] = useState<Absence[]>([]);
  const [personnels, setPersonnels] = useState<Personnel[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('TOUS');
  const [loading, setLoading] = useState(true);

  // States pour modale d'ajout
  const [showAddModal, setShowAddModal] = useState(false);
  const [newAbsenceForm, setNewAbsenceForm] = useState({
    personnelId: '',
    date_debut: new Date().toISOString().split('T')[0],
    date_fin: new Date(Date.now() + 24 * 3600 * 1000).toISOString().split('T')[0],
    motif: '',
    justification_url: ''
  });

  const fetchAbsencesAndPersonnel = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [absRes, pRes] = await Promise.all([
        fetch('/api/absences', { headers }),
        fetch('/api/personnel', { headers })
      ]);

      if (absRes.ok) setAbsences(await absRes.json());
      if (pRes.ok) setPersonnels(await pRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAbsencesAndPersonnel();
  }, [token]);

  // Déclarer une absence
  const handleDeclareAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    const { personnelId, date_debut, date_fin, motif } = newAbsenceForm;

    const selectedId = user?.role === 'ENSEIGNANT' ? user.personnelId : personnelId;
    if (!selectedId || !date_debut || !date_fin || !motif) {
      alert("Veuillez renseigner tous les champs obligatoires (Personnel, Dates et Motif d'absence).");
      return;
    }

    try {
      const res = await fetch('/api/absences', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          personnelId: selectedId,
          date_debut,
          date_fin,
          motif,
          justification_url: newAbsenceForm.justification_url || '/uploads/certificat_medical_demo.pdf'
        })
      });

      if (res.ok) {
        alert("Déclaration d'absence transmise avec succès !");
        setShowAddModal(false);
        fetchAbsencesAndPersonnel();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Erreur de déclaration d'absence.");
      }
    } catch {
      alert("Erreur de communication.");
    }
  };

  // Traiter une absence (Justifier / Refuser) par ADMIN, PROVISEUR ou SURVEILLANT
  const handleUpdateStatus = async (id: string, statut: 'JUSTIFIE' | 'REFUSE') => {
    try {
      const res = await fetch(`/api/absences/${id}/statut`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ statut })
      });

      if (res.ok) {
        alert(`Absence traitée avec statut : ${statut}`);
        fetchAbsencesAndPersonnel();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Erreur lors du traitement.");
      }
    } catch {
      alert("Impossible de joindre l'API.");
    }
  };

  const filteredAbsences = absences.filter(a => {
    const term = search.toLowerCase();
    const matchesSearch = 
      a.nomComplet.toLowerCase().includes(term) ||
      a.motif.toLowerCase().includes(term) ||
      a.departement.toLowerCase().includes(term);

    const matchesStatus = statusFilter === 'TOUS' || a.statut === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (s: string) => {
    switch (s) {
      case 'EN_ATTENTE': 
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'JUSTIFIE': 
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'REFUSE': 
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default: 
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const canValidate = ['ADMIN', 'PROVISEUR', 'SURVEILLANT'].includes(user?.role || '');

  return (
    <div className="flex flex-col gap-6">
      
      {/* Barre de Filtres */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-100 rounded-xl p-4 shadow-xs">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Chasser par nom d'enseignant, motif..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-300 outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-48 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="TOUS">Tous les États</option>
            <option value="EN_ATTENTE">En attente de justif</option>
            <option value="JUSTIFIE">Validée (Justifiée)</option>
            <option value="REFUSE">Refusée (Non justifiée)</option>
          </select>
        </div>

        {/* Bouton déclarer absence */}
        <button
          onClick={() => {
            setNewAbsenceForm({
              personnelId: user?.role === 'ENSEIGNANT' ? (user.personnelId || '') : (personnels[0]?.id || ''),
              date_debut: new Date().toISOString().split('T')[0],
              date_fin: new Date(Date.now() + 2 * 24 * 3600 * 1000).toISOString().split('T')[0],
              motif: '',
              justification_url: ''
            });
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-all shadow-sm w-fit shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Déclarer Une Absence</span>
        </button>
      </div>

      {/* Liste des Absences */}
      <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-xs">
        <h3 className="text-xs font-extrabold text-slate-800 text-left mb-4">Registre Officiel des Absences</h3>
        
        {loading ? (
          <div className="text-center py-12 text-slate-500 font-bold">Chargement des données d'absences...</div>
        ) : filteredAbsences.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-xs">
            Aucun enregistrement d'absence correspondant aux filtres.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Membre absent</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">Département</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Dates couverture</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Motifs invoqués</th>
                  <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Statut validation</th>
                  {canValidate && (
                    <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">Décisions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredAbsences.map((abs) => (
                  <tr key={abs.id} className="hover:bg-slate-50/55 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-800 text-left">
                      {abs.nomComplet}
                    </td>
                    <td className="py-4 px-4 text-left">
                      <span className="bg-slate-100 text-slate-600 font-mono text-[9px] font-bold px-2 py-0.5 rounded">
                        {abs.departement}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-left font-semibold text-slate-600">
                      du {new Date(abs.date_debut).toLocaleDateString()} au {new Date(abs.date_fin).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4 text-left text-slate-500 max-w-xs leading-relaxed">
                      {abs.motif}
                      {abs.justification_url && (
                        <div className="mt-1 text-[10px] text-blue-900 font-bold flex items-center gap-1 hover:underline cursor-pointer">
                          <FileText className="w-3 h-3 text-blue-800" />
                          <span>Justificatif médical validé.pdf</span>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-left">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold border ${getStatusBadge(abs.statut)}`}>
                        {abs.statut === 'EN_ATTENTE' ? 'En attente' : 
                         abs.statut === 'JUSTIFIE' ? 'Justifiée' : 'Non justifiée / Refusée'}
                      </span>
                    </td>
                    
                    {/* Décisions Administrateurs */}
                    {canValidate && (
                      <td className="py-4 px-4">
                        {abs.statut === 'EN_ATTENTE' ? (
                          <div className="flex items-center justify-center gap-1.5.5">
                            <button
                              onClick={() => handleUpdateStatus(abs.id, 'JUSTIFIE')}
                              className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-[10px] rounded-md transition-colors"
                              title="Justifier l'absence"
                            >
                              Valider (Justifiée)
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(abs.id, 'REFUSE')}
                              className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-[10px] rounded-md transition-colors"
                              title="Refuser de justifier"
                            >
                              Refuser
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-slate-400">Archivée</span>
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

      {/* MODALE RECOLTE ABSENCE */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-black text-slate-800">Déclarer un Arrêt / Absence</span>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleDeclareAbsence} className="p-6 flex flex-col gap-4 text-xs font-medium text-left">
              
              {user?.role !== 'ENSEIGNANT' ? (
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Membre du Personnel absent*</label>
                  <select
                    value={newAbsenceForm.personnelId}
                    onChange={(e) => setNewAbsenceForm(prev => ({ ...prev, personnelId: e.target.value }))}
                    className="border border-slate-200 rounded-lg p-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-150"
                  >
                    {personnels.map(p => (
                      <option key={p.id} value={p.id}>{p.nom} {p.prenom} ({p.fonction})</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="bg-blue-50/50 p-3 rounded-lg flex flex-col gap-0.5 border border-blue-100 font-sans">
                  <span className="text-[10px] text-blue-900 font-bold">Votre Profil Connecté</span>
                  <span className="text-xs font-extrabold text-blue-950 truncate">{user.name}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Date début d'absence*</label>
                  <input
                    type="date"
                    value={newAbsenceForm.date_debut}
                    onChange={(e) => setNewAbsenceForm(prev => ({ ...prev, date_debut: e.target.value }))}
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Date fin attendue*</label>
                  <input
                    type="date"
                    value={newAbsenceForm.date_fin}
                    onChange={(e) => setNewAbsenceForm(prev => ({ ...prev, date_fin: e.target.value }))}
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Motif médical, familial ou administratif*</label>
                <textarea
                  value={newAbsenceForm.motif}
                  onChange={(e) => setNewAbsenceForm(prev => ({ ...prev, motif: e.target.value }))}
                  required
                  placeholder="ex: Hospitalisation urgente, Consultation dentaire importante..."
                  rows={3}
                  className="border border-slate-200 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-100 outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Lien du Certificat justificatif (Optionnel)</label>
                <input
                  type="text"
                  value={newAbsenceForm.justification_url}
                  onChange={(e) => setNewAbsenceForm(prev => ({ ...prev, justification_url: e.target.value }))}
                  placeholder="Lien dropbox ou chemin du fichier justificatif"
                  className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2 rounded-xl mt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-800 shadow-xs"
                >
                  Soumettre Arrêt
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
