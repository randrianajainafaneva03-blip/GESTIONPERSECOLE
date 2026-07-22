/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { KeyRound, User as UserIcon, LogIn, Sparkles, HelpCircle, AlertCircle } from 'lucide-react';

export function Login() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) return;
    setLoading(true);
    setErrorMsg(null);
    const result = await login(username, password);
    if (!result.success) {
      setErrorMsg(result.error || 'Identifiants invalides');
    }
    setLoading(false);
  };

  // Raccourcis de connexion pour faciliter l'évaluation par l'utilisateur
  const fillShortcut = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-100 via-slate-50 to-[#EFF6FF] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200/80 flex flex-col">
        
        {/* En-tête de connexion avec Logo de l'établissement */}
        <div className="px-8 pt-8 pb-5 flex flex-col items-center gap-2 border-b border-slate-100 text-center bg-slate-50/50">
          <Logo className="w-16 h-16" showText={false} />
          <h2 className="text-sm font-black text-slate-800 tracking-tight leading-none mt-2">
            Portail Administratif Pers.Raombana
          </h2>
          <p className="text-[10px] text-slate-400 font-bold tracking-wider leading-none uppercase mt-1">
            Lycée Raombana - Antananarivo
          </p>
        </div>

        {/* Message d'erreur élégant intégré */}
        {errorMsg && (
          <div className="mx-8 mt-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold flex items-start gap-2.5 animate-in fade-in slide-in-from-top-2 duration-155 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="font-bold text-red-800">Échec d'authentification</span>
              <span className="text-[11px] text-red-600 leading-relaxed font-sans">{errorMsg}</span>
            </div>
          </div>
        )}

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-4 text-xs font-semibold text-left">
          
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Identifiant unique</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="ex: admin, faneva..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase">Mot de passe sécurisé</label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-900 text-white font-extrabold rounded-lg hover:bg-blue-800 transition-colors flex items-center justify-center gap-2 shadow-sm relative cursor-pointer"
          >
            <LogIn className="w-4 h-4 shrink-0" />
            <span>{loading ? 'Connexion en cours...' : 'Se connecter'}</span>
          </button>

          {/* Raccourcis de Test pour Faciliter la Démo des Rôles */}
          <div className="mt-4 border-t border-slate-50 pt-4 flex flex-col gap-2">
            <span className="text-[9px] font-bold text-blue-900 bg-blue-50/50 w-fit px-2 py-0.5 rounded-sm flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>COMPTES DE TEST EN UN CLIC (SELECTION RÔLES) :</span>
            </span>

            <div className="grid grid-cols-2 gap-1.5 text-center">
              
              <button
                type="button"
                onClick={() => fillShortcut('admin', 'admin123')}
                className="border border-slate-150 p-2 rounded-lg text-left hover:bg-slate-50 flex flex-col transition-all cursor-pointer"
              >
                <span className="text-[10px] font-bold text-slate-800">Administrateur</span>
                <span className="text-[8px] font-mono text-slate-450 mt-0.5">admin / admin123</span>
              </button>

              <button
                type="button"
                onClick={() => fillShortcut('proviseur', 'proviseur123')}
                className="border border-slate-150 p-2 rounded-lg text-left hover:bg-slate-50 flex flex-col transition-all cursor-pointer"
              >
                <span className="text-[10px] font-bold text-slate-800">Proviseur (Maladie)</span>
                <span className="text-[8px] font-mono text-slate-450 mt-0.5">proviseur / proviseur123</span>
              </button>

              <button
                type="button"
                onClick={() => fillShortcut('surveillant', 'surveillant123')}
                className="border border-slate-150 p-2 rounded-lg text-left hover:bg-slate-50 flex flex-col transition-all cursor-pointer"
              >
                <span className="text-[10px] font-bold text-slate-800">Surveillant Général</span>
                <span className="text-[8px] font-mono text-slate-450 mt-0.5">surveillant / surveillant123</span>
              </button>

              <button
                type="button"
                onClick={() => fillShortcut('faneva', 'enseignant123')}
                className="border border-slate-150 p-2 rounded-lg text-left hover:bg-slate-50 flex flex-col transition-all cursor-pointer"
              >
                <span className="text-[10px] font-bold text-slate-800">Enseignant</span>
                <span className="text-[8px] font-mono text-slate-450 mt-0.5">faneva / enseignant123</span>
              </button>

            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
