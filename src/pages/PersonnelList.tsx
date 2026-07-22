/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Personnel } from '../types';
import { Plus, Search, Edit2, Trash2, Mail, Phone, MapPin, UserPlus, FileEdit, Eye, X } from 'lucide-react';

export function PersonnelList() {
  const { user, token, refreshData } = useAuth();
  const [personnels, setPersonnels] = useState<Personnel[]>([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('TOUS');
  const [loading, setLoading] = useState(true);

  // States pour gestion de modales
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'CREATE' | 'EDIT' | 'VIEW'>('VIEW');
  const [selectedP, setSelectedP] = useState<Personnel | null>(null);

  // Form states
  const [formData, setFormData] = useState<Partial<Personnel>>({
    matricule: '',
    nom: '',
    prenom: '',
    sexe: 'M',
    date_naissance: '1990-01-01',
    telephone: '',
    email: '',
    adresse: '',
    fonction: '',
    departement: 'MATHEMATIQUES',
    date_embauche: new Date().toISOString().split('T')[0],
    statut: 'ACTIF',
    photo: ''
  });

  const fetchPersonnels = async () => {
    try {
      const res = await fetch('/api/personnel', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setPersonnels(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPersonnels();
  }, [token]);

  const handleOpenCreate = () => {
    setModalMode('CREATE');
    setFormData({
      matricule: `PERS-${Math.floor(100 + Math.random() * 900)}`,
      nom: '',
      prenom: '',
      sexe: 'M',
      date_naissance: '1990-01-01',
      telephone: '',
      email: '',
      adresse: '',
      fonction: '',
      departement: 'MATHEMATIQUES',
      date_embauche: new Date().toISOString().split('T')[0],
      statut: 'ACTIF',
      photo: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: Personnel) => {
    setModalMode('EDIT');
    setSelectedP(p);
    setFormData({ ...p });
    setShowModal(true);
  };

  const handleOpenView = (p: Personnel) => {
    setModalMode('VIEW');
    setSelectedP(p);
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Voulez-vous vraiment supprimer définitivement le personnel "${name}" ? Cette action réinitialisera ses cours et horaires de cours à l'emploi du temps.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/personnel/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        alert("Personnel supprimé avec succès.");
        fetchPersonnels();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Erreur de suppression.");
      }
    } catch {
      alert("Erreur de connexion.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nom || !formData.prenom || !formData.email || !formData.fonction) {
      alert("Veuillez remplir les champs obligatoires (Nom, Prénom, Email, Fonction).");
      return;
    }

    try {
      const url = modalMode === 'CREATE' ? '/api/personnel' : `/api/personnel/${selectedP?.id}`;
      const method = modalMode === 'CREATE' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert(modalMode === 'CREATE' ? "Fiche personnel créée avec succès !" : "Mise à jour enregistrée !");
        setShowModal(false);
        fetchPersonnels();
        refreshData();
      } else {
        const d = await res.json();
        alert(d.error || "Une erreur est survenue.");
      }
    } catch {
      alert("Impossible de joindre le serveur.");
    }
  };

  // Convertir une photo uploadée locale en base64 pour stockage immédiat dans la DB JSON
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredPersonnels = personnels.filter(p => {
    const term = search.toLowerCase();
    const matchesSearch = 
      p.nom.toLowerCase().includes(term) ||
      p.prenom.toLowerCase().includes(term) ||
      p.matricule.toLowerCase().includes(term) ||
      p.fonction.toLowerCase().includes(term);

    const matchesDept = deptFilter === 'TOUS' || p.departement === deptFilter;

    return matchesSearch && matchesDept;
  });

  const translateDept = (d: string) => {
    switch (d) {
      case 'MATHEMATIQUES': return 'Mathématiques';
      case 'SCIENCES': return 'SVT & Physique';
      case 'LETTRES': return 'Lettres & Langue Fr';
      case 'ADMINISTRATION': return 'Administration';
      case 'HISTOIRE_GEO': return 'Histoire-Géographie';
      case 'LANGUES': return 'Langues Étrangères';
      default: return d;
    }
  };

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'ACTIF': return 'bg-emerald-50 text-emerald-700 border-emerald-150';
      case 'CONGE': return 'bg-blue-50 text-blue-700 border-blue-150';
      case 'SUSPENDU': return 'bg-red-50 text-red-700 border-red-150';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const isEditable = user?.role === 'ADMIN';

  return (
    <div className="flex flex-col gap-6">
      
      {/* Barre de Filtres et d'Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-100 rounded-xl p-4 shadow-xs">
        
        {/* Recherche et Filtre */}
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3 w-full">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher nom, prénom, matricule..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-300 outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="w-full sm:w-48 px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="TOUS">Tous les Départements</option>
            <option value="MATHEMATIQUES">Mathématiques</option>
            <option value="SCIENCES">Sciences (SVT/Chimie)</option>
            <option value="LETTRES">Lettres & Français</option>
            <option value="HISTOIRE_GEO">Histoire-Géographie</option>
            <option value="LANGUES">Langues Étrangères</option>
            <option value="ADMINISTRATION">Administration</option>
          </select>
        </div>

        {/* Bouton d'ajout */}
        {isEditable && (
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 bg-blue-900 text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:bg-blue-800 transition-all shadow-sm w-fit shrink-0 self-start md:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Créer Fiche Personnel</span>
          </button>
        )}

      </div>

      {/* Grille de fiches */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 font-bold">Récupération des données...</div>
      ) : filteredPersonnels.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-xl p-12 text-center text-slate-400 text-xs">
          Aucun membre du personnel enregistré ne correspond à ce filtre.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPersonnels.map((p) => (
            <div
              key={p.id}
              className="bg-white border border-slate-100 rounded-2xl p-5 hover:shadow-md transition-all flex flex-col gap-4 relative group"
            >
              {/* Badge Statut */}
              <span className={`absolute top-4 right-4 text-[9px] font-bold px-2 py-0.5 rounded-full border ${getStatusColor(p.statut)}`}>
                {p.statut}
              </span>

              {/* Tête de fiche */}
              <div className="flex items-center gap-4">
                {p.photo ? (
                  <img
                    src={p.photo}
                    alt={p.nom}
                    className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-blue-900 font-black text-sm border-2 border-slate-100">
                    {p.nom[0]}{p.prenom[0]}
                  </div>
                )}
                <div className="flex flex-col min-w-0 items-start text-left">
                  <span className="text-[10px] font-mono font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-sm">
                    {p.matricule}
                  </span>
                  <h4 className="text-xs font-extrabold text-slate-800 leading-tight mt-1 truncate w-full">
                    {p.nom} {p.prenom}
                  </h4>
                  <span className="text-[10px] text-slate-500 font-sans mt-0.5 font-bold truncate w-full">
                    {p.fonction}
                  </span>
                </div>
              </div>

              {/* Coordonnées rapides */}
              <div className="border-t border-slate-50 pt-3 flex flex-col gap-1.5 text-[10px] text-slate-600 font-semibold text-left">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{p.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{p.telephone || 'Non renseigné'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{translateDept(p.departement)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="border-t border-slate-50 pt-3 mt-auto flex items-center justify-between">
                <button
                  onClick={() => handleOpenView(p)}
                  className="flex items-center gap-1.5 text-[10px] text-slate-600 hover:text-blue-900 font-bold"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Fiche complète</span>
                </button>
                
                {isEditable && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="p-1.5 text-slate-500 hover:text-blue-900 rounded-md hover:bg-slate-50"
                      title="Modifier"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, `${p.nom} ${p.prenom}`)}
                      className="p-1.5 text-slate-400 hover:text-red-700 rounded-md hover:bg-red-50"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* MODALE (Ajout, Modification et Consultation détaillée) */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl flex flex-col border border-slate-100 max-h-[90vh] overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <span className="text-xs font-black text-slate-800">
                {modalMode === 'CREATE' ? 'Enregistrement d\'une nouvelle recrue' : 
                 modalMode === 'EDIT' ? `Mise à jour de fiches : ${formData.nom}` : 
                 `Détails de la fiche administrative`}
              </span>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-slate-200 rounded-lg text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSubmit} className="p-6 flex-1 overflow-y-auto flex flex-col gap-4 text-xs font-medium">
              
              {/* Point de vue Lecture Simple */}
              {modalMode === 'VIEW' && selectedP ? (
                <div className="flex flex-col gap-5 text-left">
                  <div className="flex items-center gap-5 pb-4 border-b border-slate-100">
                    {selectedP.photo ? (
                      <img
                        src={selectedP.photo}
                        alt="Photo de profil"
                        className="w-16 h-16 rounded-full object-cover ring-2 ring-slate-100"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center font-black text-blue-900 text-lg">
                        {selectedP.nom[0]}{selectedP.prenom[0]}
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="text-[10px] font-mono font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-sm w-fit">
                        {selectedP.matricule}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-800 mt-1">
                        {selectedP.nom} {selectedP.prenom}
                      </h3>
                      <p className="text-[11px] text-slate-500 font-bold mt-0.5">
                        {selectedP.fonction} ({translateDept(selectedP.departement)})
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Sexe</span>
                      <span className="text-slate-850 font-semibold">{selectedP.sexe === 'M' ? 'Masculin' : 'Féminin'}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Date de Naissance</span>
                      <span className="text-slate-850 font-semibold">{new Date(selectedP.date_naissance).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Email Institutionnel</span>
                      <span className="text-slate-850 font-semibold">{selectedP.email}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Téléphone portable</span>
                      <span className="text-slate-850 font-semibold">{selectedP.telephone || 'Non renseigné'}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Adresse physique</span>
                      <span className="text-slate-800 font-semibold leading-relaxed">{selectedP.adresse || 'Déclaration manquante'}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">Date d'embauche</span>
                      <span className="text-slate-850 font-semibold">{new Date(selectedP.date_embauche).toLocaleDateString('fr-FR')}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[9px] font-bold text-slate-400 uppercase">État de service</span>
                      <span className={`text-[9px] font-bold border px-2 py-0.5 rounded-full w-fit ${getStatusColor(selectedP.statut)}`}>
                        {selectedP.statut}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Écran d'écriture Formulaire pour Ajout ou Modif */
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  
                  {/* Photo de profil Base64 */}
                  <div className="md:col-span-2 flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200">
                    <div className="w-14 h-14 rounded-full bg-slate-100 flex-shrink-0 flex items-center justify-center overflow-hidden border">
                      {formData.photo ? (
                        <img src={formData.photo} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold">Sans Photo</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 items-start">
                      <span className="text-[10px] font-bold text-slate-600">Sélectionner une photo de profil (JPEG/PNG) :</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="text-[10px] text-slate-500 file:mr-3 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[10px] file:font-semibold file:bg-blue-50 file:text-blue-900 hover:file:bg-blue-100"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Matricule réglementaire (Unique)*</label>
                    <input
                      type="text"
                      value={formData.matricule}
                      onChange={(e) => setFormData(prev => ({ ...prev, matricule: e.target.value.toUpperCase() }))}
                      required
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Département académique*</label>
                    <select
                      value={formData.departement}
                      onChange={(e) => setFormData(prev => ({ ...prev, departement: e.target.value as any }))}
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    >
                      <option value="MATHEMATIQUES">Mathématiques</option>
                      <option value="SCIENCES">Sciences (SVT/Chimie)</option>
                      <option value="LETTRES">Lettres & Français</option>
                      <option value="HISTOIRE_GEO">Histoire-Géographie</option>
                      <option value="LANGUES">Langues Étrangères</option>
                      <option value="ADMINISTRATION">Administration</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Nom complet (En majuscules)*</label>
                    <input
                      type="text"
                      value={formData.nom}
                      onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value.toUpperCase() }))}
                      required
                      placeholder="MADAGASCAR"
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Prénoms*</label>
                    <input
                      type="text"
                      value={formData.prenom}
                      onChange={(e) => setFormData(prev => ({ ...prev, prenom: e.target.value }))}
                      required
                      placeholder="Jean-Luc"
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Genre / Sexe*</label>
                    <div className="flex gap-4 p-2">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="sexe"
                          value="M"
                          checked={formData.sexe === 'M'}
                          onChange={() => setFormData(prev => ({ ...prev, sexe: 'M' }))}
                          className="text-blue-900"
                        />
                        <span>Homme</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="sexe"
                          value="F"
                          checked={formData.sexe === 'F'}
                          onChange={() => setFormData(prev => ({ ...prev, sexe: 'F' }))}
                          className="text-blue-900"
                        />
                        <span>Femme</span>
                      </label>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Date de Naissance*</label>
                    <input
                      type="date"
                      value={formData.date_naissance}
                      onChange={(e) => setFormData(prev => ({ ...prev, date_naissance: e.target.value }))}
                      required
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Adresse Email*</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      required
                      placeholder="faneva@lyceeraombana.mg"
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">N° Téléphone</label>
                    <input
                      type="text"
                      value={formData.telephone}
                      onChange={(e) => setFormData(prev => ({ ...prev, telephone: e.target.value }))}
                      placeholder="+261 34 00 000 00"
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Fonction officielle*</label>
                    <input
                      type="text"
                      value={formData.fonction}
                      onChange={(e) => setFormData(prev => ({ ...prev, fonction: e.target.value }))}
                      required
                      placeholder="ex: Enseignant d'Anglais"
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Date d'embauche*</label>
                    <input
                      type="date"
                      value={formData.date_embauche}
                      onChange={(e) => setFormData(prev => ({ ...prev, date_embauche: e.target.value }))}
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1 md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500">Adresse Résidence complète</label>
                    <input
                      type="text"
                      value={formData.adresse}
                      onChange={(e) => setFormData(prev => ({ ...prev, adresse: e.target.value }))}
                      placeholder="Lot II N 14 Bis Analamahitsy, Antananarivo"
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-500">Statut contrat*</label>
                    <select
                      value={formData.statut}
                      onChange={(e) => setFormData(prev => ({ ...prev, statut: e.target.value as any }))}
                      className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none hover:bg-slate-50"
                    >
                      <option value="ACTIF">ACTIF</option>
                      <option value="CONGE">CONGE</option>
                      <option value="SUSPENDU">SUSPENDU</option>
                    </select>
                  </div>

                </div>
              )}

              {/* Bottons Actions */}
              <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2 rounded-xl mt-5">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2 text-slate-700 hover:bg-slate-150 border border-slate-200 rounded-lg font-bold"
                >
                  Fermer
                </button>
                {modalMode !== 'VIEW' && (
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-blue-900 hover:bg-blue-800 text-white font-bold rounded-lg shadow-sm"
                  >
                    Confirmer & Enregistrer
                  </button>
                )}
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
