/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Logo } from './Logo';
import { 
  LayoutDashboard, Users, Clock, AlertTriangle, 
  RefreshCw, Calendar, LogOut, FileText, Settings, ShieldCheck, Mail
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user, logout, parametres } = useAuth();

  if (!user) return null;

  // Configuration des menus accessibles selon le rôle de l'utilisateur connecté
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Tableau de Bord',
      icon: LayoutDashboard,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    },
    {
      id: 'personnel',
      label: 'Gestion Personnel',
      icon: Users,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT']
    },
    {
      id: 'presences',
      label: 'Présences & Pointage',
      icon: Clock,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    },
    {
      id: 'absences',
      label: 'Absences & Justifs',
      icon: AlertTriangle,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    },
    {
      id: 'remplacements',
      label: 'Remplacements',
      icon: RefreshCw,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    },
    {
      id: 'emploi-temps',
      label: 'Emploi du Temps',
      icon: Calendar,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT', 'ENSEIGNANT']
    },
    {
      id: 'conges',
      label: 'Gestion des Congés',
      icon: ShieldCheck,
      roles: ['ADMIN', 'PROVISEUR', 'ENSEIGNANT']
    },
    {
      id: 'activites',
      label: 'Journal Activités',
      icon: FileText,
      roles: ['ADMIN', 'PROVISEUR', 'SURVEILLANT']
    },
    {
      id: 'parametres',
      label: 'Paramètres Lycée',
      icon: Settings,
      roles: ['ADMIN']
    }
  ];

  const visibleMenuItems = menuItems.filter(item => item.roles.includes(user.role));

  const translateRole = (r: string) => {
    switch (r) {
      case 'ADMIN': return 'Administrateur';
      case 'PROVISEUR': return 'Proviseur';
      case 'SURVEILLANT': return 'Surveillant Général';
      case 'ENSEIGNANT': return 'Enseignant';
      default: return r;
    }
  };

  const getRoleBadgeColor = (r: string) => {
    switch (r) {
      case 'ADMIN': return 'bg-red-500/10 text-red-400 border-red-500/20';
      case 'PROVISEUR': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'SURVEILLANT': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'ENSEIGNANT': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="w-64 bg-[#1E293B] border-r border-[#334155] flex flex-col h-full shrink-0">
      {/* Haut de la sidebar avec le Logo */}
      <div className="p-6 border-b border-[#334155]/60 flex flex-col items-start gap-1">
        <Logo className="w-11 h-11" showText={true} lightText={true} />
        <span className="text-[10px] text-slate-400 mt-2 font-semibold font-sans tracking-wide">
          {parametres?.nomLycee || 'Lycée Raombana'}
        </span>
      </div>

      {/* Profil de l'utilisateur actif */}
      <div className="px-6 py-4 flex items-center gap-3 border-b border-[#334155]/60">
        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-extrabold text-sm border-2 border-slate-700 shadow-sm ring-2 ring-slate-800/40">
          {(user.name || 'U').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-bold text-white truncate leading-snug">
            {user.name}
          </span>
          <span className={`text-[9px] font-mono border rounded-full px-2 py-0.5 mt-1 text-center font-bold tracking-wide w-fit leading-none ${getRoleBadgeColor(user.role)}`}>
            {translateRole(user.role)}
          </span>
        </div>
      </div>

      {/* Menus de navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {visibleMenuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              id={`nav-btn-${item.id}`}
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-lg transition-all duration-150 group text-left ${
                isActive
                  ? 'bg-blue-600 text-white font-bold shadow-sm shadow-blue-900/30'
                  : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
              }`}
            >
              <IconComponent 
                className={`w-4 h-4 shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                }`} 
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Zone de déconnexion */}
      <div className="p-4 border-t border-[#334155]/60">
        <button
          id="logout-button"
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-all duration-150 text-left"
        >
          <LogOut className="w-4 h-4 shrink-0 text-red-400" />
          <span>Déconnexion</span>
        </button>
      </div>
    </div>
  );
}
