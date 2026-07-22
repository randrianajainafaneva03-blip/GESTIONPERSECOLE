/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bell, CheckSquare, Clock, Calendar, Check } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onOpenClockin: () => void;
}

export function Header({ activeTab, onOpenClockin }: HeaderProps) {
  const { user, notifications, markNotificationRead, markAllNotificationsRead } = useAuth();
  const [showNotifTray, setShowNotifTray] = useState(false);

  // Filtrer les notifications non lues par l'utilisateur connecté
  const unreadNotifs = notifications.filter(
    n => !n.luPar.includes(user?.id || '')
  );

  const getMenuTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard': return 'Tableau de Bord Administratif';
      case 'personnel': return 'Gestion des Ressources Humaines';
      case 'presences': return 'Suivi des Points de Présence';
      case 'absences': return 'Déclarations et Justificatifs d\'Absences';
      case 'remplacements': return 'Coordination des Remplacements d\'Enseignants';
      case 'emploi-temps': return 'Planification Directe de l\'Emploi du Temps';
      case 'conges': return 'Suivi des Congés Académiques';
      case 'activites': return 'Journal Audit et Activités du Personnel';
      case 'parametres': return 'Configuration Générale de l\'Établissement';
      default: return 'Gestion du Personnel Lycée';
    }
  };

  const formatDateFr = () => {
    const d = new Date();
    return d.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <header className="h-16 bg-white border-b border-slate-100 px-8 flex items-center justify-between shrink-0 relative z-40">
      
      {/* Gauche: Titre dynamique */}
      <div className="flex flex-col">
        <h1 className="text-sm font-bold text-slate-800 tracking-tight leading-snug">
          {getMenuTitle(activeTab)}
        </h1>
        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium font-sans mt-0.5">
          <Calendar className="w-3 h-3 text-slate-300" />
          <span>{formatDateFr()}</span>
        </div>
      </div>

      {/* Droite: Actions rapides, UTC Clock, notifications, pointage */}
      <div className="flex items-center gap-4">
        
        {/* Horloge Madagascar / UTC */}
        <div className="hidden md:flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-lg px-3.5 py-1.5 font-mono text-xs font-bold text-slate-600">
          <Clock className="w-3.5 h-3.5 text-blue-900 animate-pulse" />
          <span>Antananarivo UTC+3</span>
        </div>

        {/* Bouton Pointage Rapide (Accessible pour tous, notamment les enseignants) */}
        {user?.personnelId && (
          <button
            id="quick-clockin-btn"
            onClick={onOpenClockin}
            className="flex items-center gap-2 bg-blue-900 text-white text-xs px-4 py-2 rounded-lg font-bold hover:bg-blue-800 active:transform active:scale-95 transition-all shadow-sm shadow-blue-200"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Pointer Présence</span>
          </button>
        )}

        {/* Cloche de notifications modulaires */}
        <div className="relative">
          <button
            id="notif-bell-btn"
            onClick={() => setShowNotifTray(!showNotifTray)}
            className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors relative"
          >
            <Bell className="w-4 h-4 text-slate-600" />
            {unreadNotifs.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-black text-white flex items-center justify-center animate-bounce border-2 border-white">
                {unreadNotifs.length}
              </span>
            )}
          </button>

          {/* Plateau des notifications */}
          {showNotifTray && (
            <div id="notif-tray-box" className="absolute right-0 mt-2.5 w-80 bg-white border border-slate-100 rounded-xl shadow-xl z-50 flex flex-col max-h-[420px] divide-y divide-slate-50">
              <div className="p-4 flex items-center justify-between bg-slate-50 rounded-t-xl">
                <span className="text-xs font-extrabold text-slate-800">Alertes Temps Réel ({unreadNotifs.length})</span>
                {unreadNotifs.length > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[10px] font-bold text-blue-900 hover:underline"
                  >
                    Tout marquer lu
                  </button>
                )}
              </div>

              <div className="overflow-y-auto flex-1 divide-y divide-slate-50">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-400 text-xs">
                    Aucune notification reçue.
                  </div>
                ) : (
                  notifications.map((n) => {
                    const isUnread = !n.luPar.includes(user?.id || '');
                    return (
                      <div
                        key={n.id}
                        className={`p-4 hover:bg-slate-50 transition-colors flex flex-col gap-1 items-start relative ${
                          isUnread ? 'bg-blue-50/20' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between w-full">
                          <span className={`text-[11px] font-bold ${isUnread ? 'text-blue-900' : 'text-slate-700'}`}>
                            {n.titre}
                          </span>
                          {isUnread && (
                            <button
                              onClick={() => markNotificationRead(n.id)}
                              className="p-1 hover:bg-blue-50 rounded text-blue-900"
                              title="Marquer comme lu"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed text-left">
                          {n.message}
                        </p>
                        <span className="text-[9px] text-slate-400 font-mono mt-1">
                          {new Date(n.quand).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
