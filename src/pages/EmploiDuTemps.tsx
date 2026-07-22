/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { EmploiTemps, Personnel } from '../types';
import { Calendar, Plus, Trash2, ShieldAlert, AlignLeft, Info, HelpCircle, X } from 'lucide-react';

export function EmploiDuTemps() {
  const { user, token, refreshData } = useAuth();
  const [emploiTemps, setEmploiTemps] = useState<EmploiTemps[]>([]);
  const [personnels, setPersonnels] = useState<Personnel[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedTeacherFilter, setSelectedTeacherFilter] = useState('TOUS');
  const [selectedRoomFilter, setSelectedRoomFilter] = useState('TOUS');

  // Form Modale state
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [formSlot, setFormSlot] = useState({
    personnelId: '',
    matiere: '',
    classe: '',
    jour: 'LUNDI' as any,
    heure_debut: '08:00',
    heure_fin: '10:00',
    salle: ''
  });

  const [conflictError, setConflictError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [eRes, pRes] = await Promise.all([
        fetch('/api/emploi-temps', { headers }),
        fetch('/api/personnel', { headers })
      ]);

      if (eRes.ok) setEmploiTemps(await eRes.json());
      if (pRes.ok) {
        const teachersOnly = (await pRes.json() as Personnel[]).filter(
          p => p.fonction.toLowerCase().includes('enseignant') || p.id.startsWith('p')
        );
        setPersonnels(teachersOnly);
        if (teachersOnly.length > 0 && !formSlot.personnelId) {
          setFormSlot(prev => ({ ...prev, personnelId: teachersOnly[0].id }));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Ajouter un cours - Soumission avec détection de conflits robuste
  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setConflictError(null);

    if (!formSlot.personnelId || !formSlot.matiere || !formSlot.classe || !formSlot.salle) {
      alert("Tous les champs sont obligatoires.");
      return;
    }

    try {
      const res = await fetch('/api/emploi-temps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formSlot)
      });

      if (res.ok) {
        alert("Cours programmé avec succès !");
        setShowPlanModal(false);
        fetchData();
        refreshData();
      } else {
        const d = await res.json();
        // Conflit détecté
        setConflictError(d.error || "Une erreur s'est produite lors de la vérification de conflits.");
      }
    } catch {
      alert("Erreur de connexion serveur.");
    }
  };

  // Supprimer un cours
  const handleDeleteSlot = async (id: string, detail: string) => {
    if (!window.confirm(`Retirer le cours "${detail}" de l'Emploi du temps ?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/emploi-temps/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
        refreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Filtrer l'emploi du temps
  const filteredSlots = emploiTemps.filter(slot => {
    const teachMatch = selectedTeacherFilter === 'TOUS' || slot.personnelId === selectedTeacherFilter;
    const roomMatch = selectedRoomFilter === 'TOUS' || slot.salle === selectedRoomFilter;
    return teachMatch && roomMatch;
  });

  // Unique lists for dropdowns
  const roomsList = Array.from(new Set(emploiTemps.map(s => s.salle).filter(Boolean)));
  const joursSemaine = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI'];

  const canEdit = ['ADMIN', 'PROVISEUR', 'SURVEILLANT'].includes(user?.role || '');

  return (
    <div className="flex flex-col gap-6">
      
      {/* Barre d'action avec filtres */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-100 rounded-xl p-4 shadow-xs">
        
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
          {/* Par Enseignant */}
          <div className="flex flex-col gap-1 w-full sm:max-w-xs items-start">
            <span className="text-[9px] font-bold text-slate-400 uppercase">Filtrer par Enseignant</span>
            <select
              value={selectedTeacherFilter}
              onChange={(e) => setSelectedTeacherFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="TOUS">Tous les Enseignants</option>
              {personnels.map(p => (
                <option key={p.id} value={p.id}>{p.nom} {p.prenom}</option>
              ))}
            </select>
          </div>

          {/* Par Salle */}
          <div className="flex flex-col gap-1 w-full sm:max-w-xs items-start">
            <span className="text-[9px] font-bold text-slate-400 uppercase">Filtrer par Salle de Classe</span>
            <select
              value={selectedRoomFilter}
              onChange={(e) => setSelectedRoomFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="TOUS">Toutes les Salles</option>
              {roomsList.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>

        {canEdit && (
          <button
            onClick={() => {
              setConflictError(null);
              setFormSlot({
                personnelId: personnels[0]?.id || '',
                matiere: '',
                classe: '',
                jour: 'LUNDI',
                heure_debut: '08:00',
                heure_fin: '10:00',
                salle: ''
              });
              setShowPlanModal(true);
            }}
            className="flex items-center gap-2 bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-all shadow-sm w-fit shrink-0 self-start md:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Planifier Un Cours</span>
          </button>
        )}

      </div>

      {/* Grille des Jours de cours */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {joursSemaine.map((jour) => {
          const slotsDuJour = filteredSlots.filter(s => s.jour === jour);
          return (
            <div key={jour} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col gap-3 min-h-[220px]">
              
              {/* Entête du Jour */}
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <span className="text-xs font-black text-slate-800 tracking-wider font-sans uppercase">
                  {jour}
                </span>
                <span className="text-[9px] font-bold bg-blue-50 text-blue-900 px-2 py-0.5 rounded-full">
                  {slotsDuJour.length} {slotsDuJour.length > 1 ? 'cours' : 'cours'}
                </span>
              </div>

              {/* Liste des cours du jour */}
              <div className="flex-1 flex flex-col gap-3 mt-1.5 list-none">
                {slotsDuJour.length === 0 ? (
                  <span className="text-[10px] text-slate-400 italic my-auto text-center">Aucun cours planifié</span>
                ) : (
                  slotsDuJour.map((slot) => (
                    <li
                      key={slot.id}
                      className="border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition-colors rounded-xl p-3 flex flex-col items-start gap-1 relative group text-left"
                    >
                      {/* Supprimer slot */}
                      {canEdit && (
                        <button
                          onClick={() => handleDeleteSlot(slot.id, `${slot.matiere} (${slot.classe})`)}
                          className="absolute top-2.5 right-2.5 p-1 text-slate-400 hover:text-red-700 bg-white shadow-xs border border-slate-100 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}

                      <div className="flex items-center gap-1">
                        <span className="text-[9px] font-mono font-black text-slate-500 bg-slate-200/60 px-1.5 py-0.5 rounded">
                          {slot.heure_debut} - {slot.heure_fin}
                        </span>
                        <span className="text-[9px] font-bold text-blue-900 bg-blue-50 px-1.5 py-0.5 rounded animate-pulse">
                          {slot.classe}
                        </span>
                      </div>

                      <h4 className="text-xs font-extrabold text-slate-800 tracking-tight leading-tight mt-1.5">
                        {slot.matiere}
                      </h4>

                      <div className="flex flex-col gap-0.5 mt-1">
                        <span className="text-[10px] text-slate-500 font-bold">
                          Intervenant: {slot.nomEnseignant}
                        </span>
                        <span className="text-[9px] text-slate-405 font-mono italic">
                          Salle: {slot.salle}
                        </span>
                      </div>

                    </li>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* MODALE D'AJOUT PLAN DE COURS AVEC DETECTION DE CONFLITS */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col border border-slate-100 overflow-hidden">
            
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-black text-slate-800">Planifier un Créneau de Cours</span>
              <button onClick={() => setShowPlanModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSlot} className="p-6 flex flex-col gap-4 text-xs font-medium text-left">
              
              {/* Message de Conflit Détecté */}
              {conflictError && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-[10px] rounded-lg flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-extrabold text-red-800">CONFLIT DETECTE :</span>
                    <p className="leading-relaxed">{conflictError}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Choisir Enseignant Référent*</label>
                <select
                  value={formSlot.personnelId}
                  onChange={(e) => setFormSlot(prev => ({ ...prev, personnelId: e.target.value }))}
                  required
                  className="border border-slate-200 rounded-lg p-2.5 bg-white outline-none focus:ring-2 focus:ring-blue-150"
                >
                  <option value="">-- Sélectionner l'enseignant --</option>
                  {personnels.map(p => (
                    <option key={p.id} value={p.id}>{p.nom} {p.prenom} ({p.departement})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Matière du cours*</label>
                  <input
                    type="text"
                    value={formSlot.matiere}
                    onChange={(e) => setFormSlot(prev => ({ ...prev, matiere: e.target.value }))}
                    placeholder="ex: Algèbre, Sciences Phys..."
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-bold text-slate-500">Classe / Auditoire*</label>
                  <input
                    type="text"
                    value={formSlot.classe}
                    onChange={(e) => setFormSlot(prev => ({ ...prev, classe: e.target.value }))}
                    placeholder="ex: Seconde A, Terminale S"
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1 col-span-1">
                  <label className="text-[10px] font-bold text-slate-500">Jour*</label>
                  <select
                    value={formSlot.jour}
                    onChange={(e) => setFormSlot(prev => ({ ...prev, jour: e.target.value as any }))}
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 bg-white outline-none"
                  >
                    <option value="LUNDI">Lundi</option>
                    <option value="MARDI">Mardi</option>
                    <option value="MERCREDI">Mercredi</option>
                    <option value="JEUDI">Jeudi</option>
                    <option value="VENDREDI">Vendredi</option>
                    <option value="SAMEDI">Samedi</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1 col-span-1">
                  <label className="text-[10px] font-bold text-slate-500 font-mono">Dès (Début)*</label>
                  <input
                    type="text"
                    value={formSlot.heure_debut}
                    onChange={(e) => setFormSlot(prev => ({ ...prev, heure_debut: e.target.value }))}
                    placeholder="08:00"
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1 col-span-1">
                  <label className="text-[10px] font-bold text-slate-500 font-mono">À (Fin)*</label>
                  <input
                    type="text"
                    value={formSlot.heure_fin}
                    onChange={(e) => setFormSlot(prev => ({ ...prev, heure_fin: e.target.value }))}
                    placeholder="10:00"
                    required
                    className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">Numéro ou Nom de Salle*</label>
                <input
                  type="text"
                  value={formSlot.salle}
                  onChange={(e) => setFormSlot(prev => ({ ...prev, salle: e.target.value }))}
                  required
                  placeholder="ex: Labo Biologie, Salle 104"
                  className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2 rounded-xl mt-4">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="flex-1 py-1.5 border border-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-100"
                >
                  Fermer
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-blue-900 text-white font-bold rounded-lg hover:bg-blue-800"
                >
                  Planifier
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
