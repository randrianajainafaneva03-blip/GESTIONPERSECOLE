/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Building, Mail, Phone, MapPin, Database, Sparkles, 
  FileSpreadsheet, ArrowDownToLine, RefreshCcw 
} from 'lucide-react';

export function Parametres() {
  const { parametres, token, updateParametres, triggerBackup } = useAuth();

  // Form states matching school info
  const [nomLycee, setNomLycee] = useState(parametres?.nomLycee || 'Lycée Raombana');
  const [emailLycee, setEmailLycee] = useState(parametres?.emailLycee || 'contact@lyceeraombana.mg');
  const [telLycee, setTelLycee] = useState(parametres?.telLycee || '+261 34 11 234 56');
  const [adresseLycee, setAdresseLycee] = useState(parametres?.adresseLycee || 'Anosy Avaratra, Antananarivo, Madagascar');
  
  const [saving, setSaving] = useState(false);
  const [backupLog, setBackupLog] = useState<string | null>(null);

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await updateParametres({
      nomLycee,
      emailLycee,
      telLycee,
      adresseLycee
    });
    setSaving(false);
    if (ok) {
      alert("Informations de l'établissement sauvegardées !");
    } else {
      alert("Erreur d'enregistrement.");
    }
  };

  // Traiter sauvegarde / Backup base de données
  const handleBackupDatabase = async () => {
    try {
      const data = await triggerBackup();
      if (data.success) {
        setBackupLog(`[Sauvegarde Réussie] - ${new Date(data.timestamp).toLocaleTimeString()} : ${data.summary}`);
        alert("La base de données a été compressée et archivée avec succès !");
      }
    } catch {
      alert("Erreur lors de la sauvegarde.");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
      
      {/* 1. Informations de l'Établissement */}
      <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
        <div className="flex items-center gap-1.5 border-b border-slate-50 pb-3">
          <Building className="w-4 h-4 text-blue-900" />
          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-tight">Coordonnées de l'Établissement</h3>
        </div>

        <form onSubmit={handleSaveInfo} className="flex flex-col gap-4 text-xs font-medium">
          
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500">Nom officiel du Lycée*</label>
            <input
              type="text"
              value={nomLycee}
              onChange={(e) => setNomLycee(e.target.value)}
              required
              className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500">Adresse Mail institutionnelle*</label>
            <input
              type="email"
              value={emailLycee}
              onChange={(e) => setEmailLycee(e.target.value)}
              required
              className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500">Numéro de Téléphone Lycée*</label>
            <input
              type="text"
              value={telLycee}
              onChange={(e) => setTelLycee(e.target.value)}
              required
              className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500">Adresse de Situation géographique*</label>
            <input
              type="text"
              value={adresseLycee}
              onChange={(e) => setAdresseLycee(e.target.value)}
              required
              className="border border-slate-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-100 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-blue-900 text-white font-bold text-xs rounded-xl hover:bg-blue-800 transition-colors cursor-pointer mt-2"
          >
            {saving ? 'Sauvegarde...' : 'Garder les modifications'}
          </button>

        </form>
      </div>

      <div className="flex flex-col gap-6">
        
        {/* 2. Sauvegarde & Maintenance de Données */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-1.5 border-b border-slate-50 pb-3">
            <Database className="w-4 h-4 text-blue-900" />
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-tight">Maintenance & Sauvegarde</h3>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed">
            Conserver une copie externe de secours de l'état structurel du Lycée Raombana. Les données sont sauvegardées au format JSON.
          </p>

          <button
            onClick={handleBackupDatabase}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2"
          >
            <RefreshCcw className="w-3.5 h-3.5 text-slate-505" />
            <span>Déclencher Backup Base Données</span>
          </button>

          {backupLog && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-[10px] text-emerald-800 font-mono font-bold leading-normal">
              {backupLog}
            </div>
          )}
        </div>

        {/* 3. Télécharger les Rapports PDF / EXCEL (Module 11) */}
        <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center gap-1.5 border-b border-slate-50 pb-3">
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-tight">Rapports et Exports Tabulaires</h3>
          </div>

          <p className="text-[10px] text-slate-400 leading-relaxed">
            Téléchargez les données courantes révisées au format Spreadsheet CSV compatible Microsoft Excel et libreOffice Calc.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
            
            {/* Rapport 1 : Présences */}
            <a
              href="/api/rapports/excel/presences"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center border hover:border-emerald-500 hover:bg-emerald-50/10 p-4 rounded-xl text-center gap-2 transition-all bg-slate-50 text-slate-700 font-sans"
            >
              <ArrowDownToLine className="w-5 h-5 text-emerald-600 animate-bounce" />
              <div className="flex flex-col">
                <span className="text-[10px] font-extrabold leading-tight">Présences</span>
                <span className="text-[8px] text-slate-450 font-bold uppercase mt-0.5">EXCEL CSV</span>
              </div>
            </a>

            {/* Rapport 2 : Absences */}
            <a
              href="/api/rapports/excel/absences"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center border hover:border-emerald-500 hover:bg-emerald-50/10 p-4 rounded-xl text-center gap-2 transition-all bg-slate-50 text-slate-700 font-sans"
            >
              <ArrowDownToLine className="w-5 h-5 text-emerald-600 animate-bounce" />
              <div className="flex flex-col">
                <span className="text-[10px] font-extrabold leading-tight">Absences</span>
                <span className="text-[8px] text-slate-450 font-bold uppercase mt-0.5">EXCEL CSV</span>
              </div>
            </a>

            {/* Rapport 3 : Congés */}
            <a
              href="/api/rapports/excel/conges"
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center justify-center border hover:border-emerald-500 hover:bg-emerald-50/10 p-4 rounded-xl text-center gap-2 transition-all bg-slate-50 text-slate-700 font-sans"
            >
              <ArrowDownToLine className="w-5 h-5 text-emerald-600 animate-bounce" />
              <div className="flex flex-col">
                <span className="text-[10px] font-extrabold leading-tight">Congés</span>
                <span className="text-[8px] text-slate-450 font-bold uppercase mt-0.5">EXCEL CSV</span>
              </div>
            </a>

          </div>
        </div>

      </div>

    </div>
  );
}
