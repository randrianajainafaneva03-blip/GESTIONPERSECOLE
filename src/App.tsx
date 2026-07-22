/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CameraModal } from './components/CameraModal';

// Pages
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { PersonnelList } from './pages/PersonnelList';
import { Presences } from './pages/Presences';
import { Absences } from './pages/Absences';
import { Remplacements } from './pages/Remplacements';
import { EmploiDuTemps } from './pages/EmploiDuTemps';
import { Conges } from './pages/Conges';
import { Activites } from './pages/Activites';
import { Parametres } from './pages/Parametres';

//import '../src/index.css';

function MainAppShell() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [openClockin, setOpenClockin] = useState(false);
  const [showPointageToast, setShowPointageToast] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 border-4 border-blue-900 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-500 font-bold font-sans">Chargement de votre session Pers.Raombana...</span>
      </div>
    );
  }

  // Si non connecté, afficher l'écran d'Authentification
  if (!user) {
    return <Login />;
  }

  // Rendu conditionnel des pages selon l'onglet actif de la sidebar
  const renderActivePage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard onOpenClockin={() => setOpenClockin(true)} />;
      case 'personnel':
        return <PersonnelList />;
      case 'presences':
        return <Presences onOpenClockin={() => setOpenClockin(true)} />;
      case 'absences':
        return <Absences />;
      case 'remplacements':
        return <Remplacements />;
      case 'emploi-temps':
        return <EmploiDuTemps />;
      case 'conges':
        return <Conges />;
      case 'activites':
        return <Activites />;
      case 'parametres':
        return <Parametres />;
      default:
        return <Dashboard onOpenClockin={() => setOpenClockin(true)} />;
    }
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden text-slate-700 font-sans antialiased relative">
      
      {/* Barre de navigation gauche (Drawer de rôles) */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Colonne de droite principale */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        
        {/* Entête avec alertes temps réel */}
        <Header activeTab={activeTab} onOpenClockin={() => setOpenClockin(true)} />

        {/* Zone de contenu principale (Scroller interne) */}
        <main className="flex-1 p-8 overflow-y-auto min-w-0">
          <div className="max-w-7xl mx-auto">
            {renderActivePage()}
          </div>
        </main>

      </div>

      {/* Terminal de Pointage Webcam / Simulateur */}
      {openClockin && (
        <CameraModal 
          onClose={() => setOpenClockin(false)} 
          onSuccess={() => {
            setShowPointageToast(true);
            setOpenClockin(false);
            setTimeout(() => {
              setShowPointageToast(false);
            }, 6000);
          }} 
        />
      )}

      {/* Notification Toast persistante */}
      {showPointageToast && (
        <div className="fixed bottom-6 right-6 bg-slate-900 border border-slate-800 text-white p-4 rounded-2xl shadow-xl z-55 flex items-start gap-3.5 max-w-sm animate-in fade-in slide-in-from-bottom-6 duration-300">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold shrink-0 mt-0.5 text-xs">
            ✓
          </div>
          <div className="flex flex-col text-left min-w-0">
            <span className="text-xs font-black text-white">Pointage FaceID Enregistré</span>
            <span className="text-[11px] text-slate-300 leading-normal mt-0.5 font-sans">
              Votre présence a été authentifiée officiellement et marquée sur le registre du Lycée.
            </span>
          </div>
          <button 
            onClick={() => setShowPointageToast(false)} 
            className="text-base text-slate-400 hover:text-white font-semibold font-sans mt-[-2px]"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppShell />
    </AuthProvider>
  );
}
