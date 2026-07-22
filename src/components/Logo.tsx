/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  lightText?: boolean;
}

export function Logo({ className = "w-12 h-12", showText = true, lightText = false }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <div className={`${className} flex-shrink-0 relative`}>
        {/* SVG Crest de premier plan imitant l'insigne officiel du Lycée Raombana */}
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full drop-shadow-md select-none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cercle d'arrière-plan */}
          <circle cx="100" cy="100" r="95" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          
          {/* Soleil Levant du haut (symbole éducatif d'avenir brillant) */}
          <g transform="translate(100, 45)">
            <circle cx="0" cy="0" r="14" fill="#F97316" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((angle) => (
              <line
                key={angle}
                x1="0"
                y1="0"
                x2={18 * Math.cos((angle * Math.PI) / 180)}
                y2={18 * Math.sin((angle * Math.PI) / 180)}
                stroke="#F97316"
                strokeWidth="4"
                strokeLinecap="round"
              />
            ))}
          </g>

          {/* Silhouette de colline & nature (représente l'environnement verdoyant d'Anosy Avaratra) */}
          <path
            d="M 12 135 Q 60 110 100 135 T 188 135 L 188 185 L 12 185 Z"
            fill="#15803D"
            opacity="0.85"
          />
          <path
            d="M 12 150 Q 80 130 130 162 T 188 150 L 188 185 L 12 185 Z"
            fill="#166534"
          />

          {/* Silhouette du Palais de la Reine (Rova de Manjakamiadana) symbolisant Madagascar en fond */}
          <g transform="translate(45, 48) scale(0.6)" stroke="#0F172A" strokeWidth="2.5" fill="#E2E8F0">
            {/* Corps du château */}
            <rect x="15" y="40" width="60" height="50" rx="3" fill="#D1D5DB" />
            <rect x="25" y="45" width="40" height="40" fill="#E5E7EB" />
            {/* Tours d'angle */}
            <rect x="8" y="25" width="12" height="70" rx="2" fill="#9CA3AF" />
            <polygon points="8,25 14,12 20,25" fill="#1E3A8A" />
            <rect x="70" y="25" width="12" height="70" rx="2" fill="#9CA3AF" />
            <polygon points="70,25 76,12 82,25" fill="#1E3A8A" />
            {/* Fenêtre & Arches */}
            <rect x="40" y="55" width="10" height="15" rx="5" fill="#1E293B" />
          </g>

          {/* Forme de l'île de Madagascar avec les couleurs du drapeau (vert, blanc, rouge) */}
          <g transform="translate(112, 35) scale(0.6)">
            {/* Zone Rouge */}
            <path
              d="M 40 10 C 60 40 45 70 50 110 L 25 100 C 22 70 30 40 25 15 Z"
              fill="#EF4444"
            />
            {/* Zone Verte */}
            <path
              d="M 25 15 C 30 40 22 70 25 100 L 5 80 C 8 50 12 30 10 12 Z"
              fill="#22C55E"
            />
            {/* Phare ou base blanche d'union */}
            <path
              d="M 25 15 L 25 100 L 15 90 L 15 12 Z"
              fill="#FFFFFF"
              opacity="0.9"
            />
          </g>

          {/* Livre Ouvert Éducatif */}
          <g transform="translate(100, 115)">
            <path
              d="M -75 12 Q -35 -1 0 16 Q 35 -1 75 12 L 68 40 Q 30 25 0 42 Q -30 25 -68 40 Z"
              fill="#F8FAFC"
              stroke="#0F172A"
              strokeWidth="4.5"
              strokeLinejoin="round"
            />
            {/* Pages superposées */}
            <path d="M -71 18 Q -33 5 0 22" stroke="#0F172A" strokeWidth="2.5" />
            <path d="M 0 22 Q 33 5 71 18" stroke="#0F172A" strokeWidth="2.5" />
            <path d="M -71 28 Q -33 15 0 32" stroke="#0F172A" strokeWidth="1.5" />
            <path d="M 0 32 Q 33 15 71 28" stroke="#0F172A" strokeWidth="1.5" />
            {/* Reliure centrale */}
            <line x1="0" y1="16" x2="0" y2="42" stroke="#0F172A" strokeWidth="3.5" />
          </g>

          {/* Coiffe Académique (Mortarboard / Graduation Cap) au dessus du livre */}
          <g transform="translate(100, 95)">
            {/* Losange supérieur */}
            <polygon
              points="0,-16 48,-2 0,12 -48,-2"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="3.5"
            />
            <polygon
              points="0,-12 38,-1 0,10 -38,-1"
              fill="#334155"
            />
            {/* Calotte inférieure */}
            <path
              d="M -22 3 L -22 13 C -22 20 22 20 22 13 L 22 3"
              fill="#1E293B"
              stroke="#0F172A"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            {/* Cordon et Gland */}
            <path d="M 0 -2 L 32 16 L 33 26" stroke="#EAB308" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <circle cx="33" cy="28" r="3" fill="#EAB308" />
          </g>

          {/* Ruban Bannière Rouge du bas pour le nom du Lycée */}
          <path
            d="M 10 148 Q 100 132 190 148 L 180 178 Q 100 158 20 178 Z"
            fill="#EF4444"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          
          {/* Texte Cintré "LYCÉE RAOMBANA" à l'intérieur du ruban */}
          {/* Chemin invisible pour loger le texte de manière courbée */}
          <defs>
            <path
              id="bannerTextPath"
              d="M 22 165 Q 100 148 178 165"
            />
          </defs>
          <text fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="Inter, sans-serif" letterSpacing="0.8">
            <textPath href="#bannerTextPath" startOffset="50%" textAnchor="middle">
              LYCÉE RAOMBANA
            </textPath>
          </text>

          {/* Sous-titre "ANTANANARIVO" en bas à l'extérieur du ruban */}
          <text
            x="100"
            y="192"
            fill="#FFFFFF"
            fontSize="8"
            fontWeight="bold"
            fontFamily="monospace"
            textAnchor="middle"
            letterSpacing="1.2"
          >
            ANTANANARIVO
          </text>
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <span className={`font-sans font-black tracking-tight text-xl flex items-center gap-1.5 leading-none ${
            lightText ? 'text-white' : 'text-blue-900'
          }`}>
            Pers.Raombana
          </span>
          <span className={`font-mono text-[9px] font-bold tracking-widest leading-none mt-1 ${
            lightText ? 'text-emerald-400' : 'text-emerald-600'
          }`}>
            LYCÉE DE RÉFÉRENCE
          </span>
        </div>
      )}
    </div>
  );
}
