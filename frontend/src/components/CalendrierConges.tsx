import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DemandeConge } from '../types';

interface CalendrierCongesProps {
  demandes: DemandeConge[];
  title?: string;
}

// Noms des mois et jours en français
const MOIS = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
const JOURS = ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'];

// Palette de couleurs pour chaque employé (cyclique)
const COULEURS_EMPLOYE = [
  { bg: 'rgba(99,102,241,0.2)',  border: 'rgba(99,102,241,0.6)',  text: '#818cf8' },
  { bg: 'rgba(16,185,129,0.2)', border: 'rgba(16,185,129,0.6)', text: '#34d399' },
  { bg: 'rgba(245,158,11,0.2)', border: 'rgba(245,158,11,0.6)', text: '#fbbf24' },
  { bg: 'rgba(239,68,68,0.2)',  border: 'rgba(239,68,68,0.6)',  text: '#f87171' },
  { bg: 'rgba(14,165,233,0.2)', border: 'rgba(14,165,233,0.6)', text: '#38bdf8' },
  { bg: 'rgba(168,85,247,0.2)', border: 'rgba(168,85,247,0.6)', text: '#c084fc' },
  { bg: 'rgba(236,72,153,0.2)', border: 'rgba(236,72,153,0.6)', text: '#f472b6' },
  { bg: 'rgba(20,184,166,0.2)', border: 'rgba(20,184,166,0.6)', text: '#2dd4bf' },
];

/**
 * Composant calendrier mensuel affichant les congés approuvés.
 * Chaque employé a une couleur distincte. Au survol d'un événement,
 * une infobulle affiche le nom, le type de congé et la durée.
 */
const CalendrierConges = ({ demandes, title = 'Calendrier des congés' }: CalendrierCongesProps) => {
  const now = new Date();
  const [currentYear,  setYear]  = useState(now.getFullYear());
  const [currentMonth, setMonth] = useState(now.getMonth()); // 0-indexed
  const [tooltip, setTooltip]    = useState<{ demande: DemandeConge; x: number; y: number } | null>(null);

  // ──────────────────────────────────────
  // Couleur unique par employé
  // ──────────────────────────────────────
  const employeColorMap = new Map<string, typeof COULEURS_EMPLOYE[0]>();
  let colorIndex = 0;
  demandes.forEach(d => {
    const key = d.employeId;
    if (!employeColorMap.has(key)) {
      employeColorMap.set(key, COULEURS_EMPLOYE[colorIndex % COULEURS_EMPLOYE.length]);
      colorIndex++;
    }
  });

  // ──────────────────────────────────────
  // Construction de la grille du mois
  // ──────────────────────────────────────
  const firstDay  = new Date(currentYear, currentMonth, 1);
  const lastDay   = new Date(currentYear, currentMonth + 1, 0);
  const totalDays = lastDay.getDate();

  // Lundi = 0, Dimanche = 6 (transformation depuis getDay() où Dim=0)
  const startOffset = (firstDay.getDay() + 6) % 7;

  // Nombre de cellules total (grille de 6 semaines max)
  const totalCells = Math.ceil((startOffset + totalDays) / 7) * 7;
  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
    ...Array(totalCells - startOffset - totalDays).fill(null),
  ];

  // ──────────────────────────────────────
  // Quelles demandes tombent dans une journée donnée ?
  // ──────────────────────────────────────
  const getDemandesForDay = (day: number): DemandeConge[] => {
    const date = new Date(currentYear, currentMonth, day);
    date.setHours(0, 0, 0, 0);
    return demandes.filter(d => {
      const debut = new Date(d.dateDebut); debut.setHours(0, 0, 0, 0);
      const fin   = new Date(d.dateFin);   fin.setHours(0, 0, 0, 0);
      return date >= debut && date <= fin;
    });
  };

  // ──────────────────────────────────────
  // Navigation mois précédent / suivant
  // ──────────────────────────────────────
  const prevMonth = () => {
    if (currentMonth === 0) { setMonth(11); setYear(y => y - 1); }
    else                    { setMonth(m => m - 1); }
  };
  const nextMonth = () => {
    if (currentMonth === 11) { setMonth(0); setYear(y => y + 1); }
    else                     { setMonth(m => m + 1); }
  };

  const today = now.getDate();
  const isCurrentMonth = now.getMonth() === currentMonth && now.getFullYear() === currentYear;

  // ──────────────────────────────────────
  // Légende des employés présents ce mois
  // ──────────────────────────────────────
  const employesCeMois = Array.from(new Map(
    demandes
      .filter(d => {
        const debut = new Date(d.dateDebut);
        const fin   = new Date(d.dateFin);
        return (
          (debut.getFullYear() === currentYear && debut.getMonth() === currentMonth) ||
          (fin.getFullYear()   === currentYear && fin.getMonth()   === currentMonth)
        );
      })
      .map(d => [d.employeId, `${d.employePrenom} ${d.employeNom}`])
  ).entries());

  return (
    <div>
      {/* ── En-tête navigation ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>
            {MOIS[currentMonth]} {currentYear}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
            {demandes.filter(d => {
              const debut = new Date(d.dateDebut);
              const fin   = new Date(d.dateFin);
              return (
                (debut.getFullYear() === currentYear && debut.getMonth() === currentMonth) ||
                (fin.getFullYear()   === currentYear && fin.getMonth()   === currentMonth)
              );
            }).length} congé(s) ce mois
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={prevMonth}
            className="btn btn-ghost btn-icon"
            title="Mois précédent"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => { setMonth(now.getMonth()); setYear(now.getFullYear()); }}
            className="btn btn-ghost btn-sm"
          >
            Aujourd'hui
          </button>
          <button
            onClick={nextMonth}
            className="btn btn-ghost btn-icon"
            title="Mois suivant"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      {/* ── Grille calendrier ── */}
      <div style={{
        background: 'var(--bg-glass)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border)',
        borderRadius: 16,
        overflow: 'hidden',
      }}>
        {/* En-têtes des jours */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--border)' }}>
          {JOURS.map((j, idx) => (
            <div key={j} style={{
              padding: '10px 0',
              textAlign: 'center',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 1,
              color: idx >= 5 ? 'var(--text-muted)' : 'var(--text-secondary)',
              borderRight: idx < 6 ? '1px solid var(--border-light)' : 'none',
            }}>
              {j}
            </div>
          ))}
        </div>

        {/* Cellules des jours */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {cells.map((day, idx) => {
            const isWeekend = idx % 7 >= 5;
            const isToday   = isCurrentMonth && day === today;
            const dayDemandes = day ? getDemandesForDay(day) : [];

            return (
              <div
                key={idx}
                style={{
                  minHeight: 90,
                  padding: '6px 8px',
                  borderRight: idx % 7 < 6 ? '1px solid var(--border-light)' : 'none',
                  borderBottom: idx < cells.length - 7 ? '1px solid var(--border-light)' : 'none',
                  background: !day
                    ? 'rgba(0,0,0,0.08)'
                    : isWeekend
                    ? 'rgba(255,255,255,0.01)'
                    : 'transparent',
                  transition: 'background 0.15s',
                }}
              >
                {/* Numéro du jour */}
                {day && (
                  <div style={{
                    width: 26, height: 26,
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13,
                    fontWeight: isToday ? 800 : 400,
                    marginBottom: 4,
                    background: isToday ? 'var(--primary)' : 'transparent',
                    color: isToday ? 'white' : isWeekend ? 'var(--text-muted)' : 'var(--text-secondary)',
                    boxShadow: isToday ? '0 0 12px rgba(99,102,241,0.6)' : 'none',
                  }}>
                    {day}
                  </div>
                )}

                {/* Événements congés */}
                {dayDemandes.slice(0, 3).map((d, i) => {
                  const colors = employeColorMap.get(d.employeId) || COULEURS_EMPLOYE[0];
                  const debut  = new Date(d.dateDebut); debut.setHours(0,0,0,0);
                  const fin    = new Date(d.dateFin);   fin.setHours(0,0,0,0);
                  const curr   = new Date(currentYear, currentMonth, day!);
                  const isStart = curr.getTime() === debut.getTime();
                  const isEnd   = curr.getTime() === fin.getTime();

                  return (
                    <div
                      key={d.id + i}
                      onMouseEnter={e => setTooltip({ demande: d, x: (e.currentTarget as HTMLElement).getBoundingClientRect().left, y: (e.currentTarget as HTMLElement).getBoundingClientRect().top })}
                      onMouseLeave={() => setTooltip(null)}
                      style={{
                        padding: '2px 6px',
                        marginBottom: 2,
                        borderRadius: isStart && isEnd ? 6 : isStart ? '6px 0 0 6px' : isEnd ? '0 6px 6px 0' : 2,
                        background: colors.bg,
                        borderLeft: isStart ? `3px solid ${colors.border}` : 'none',
                        borderRight: isEnd  ? `3px solid ${colors.border}` : 'none',
                        fontSize: 10,
                        fontWeight: 600,
                        color: colors.text,
                        cursor: 'pointer',
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                        textOverflow: 'ellipsis',
                        transition: 'opacity 0.15s',
                      }}
                      title={`${d.employePrenom} ${d.employeNom} — ${d.typeCongeLibelle}`}
                    >
                      {isStart ? `${d.employePrenom} ${d.employeNom[0]}.` : ''}
                    </div>
                  );
                })}

                {/* Indicateur "+N" si plus de 3 événements */}
                {dayDemandes.length > 3 && (
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, paddingLeft: 2 }}>
                    +{dayDemandes.length - 3} autre{dayDemandes.length - 3 > 1 ? 's' : ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Légende employés ── */}
      {employesCeMois.length > 0 && (
        <div style={{ marginTop: 20, padding: 16, background: 'var(--bg-glass)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
            Légende — Collaborateurs en congé ce mois
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {employesCeMois.map(([empId, nom]) => {
              const colors = employeColorMap.get(empId) || COULEURS_EMPLOYE[0];
              return (
                <div key={empId} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 20, background: colors.bg, border: `1px solid ${colors.border}` }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: colors.text }} />
                  <span style={{ fontSize: 12, fontWeight: 600, color: colors.text }}>{nom}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Tooltip au survol ── */}
      {tooltip && (
        <div style={{
          position: 'fixed',
          left: Math.min(tooltip.x, window.innerWidth - 240),
          top: tooltip.y - 90,
          zIndex: 9999,
          background: 'var(--bg-700)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: '10px 14px',
          boxShadow: 'var(--shadow-lg)',
          minWidth: 200,
          pointerEvents: 'none',
        }}>
          <p style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13, marginBottom: 4 }}>
            {tooltip.demande.employePrenom} {tooltip.demande.employeNom}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 2 }}>
            📋 {tooltip.demande.typeCongeLibelle}
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            📅 {new Date(tooltip.demande.dateDebut).toLocaleDateString('fr-FR')} → {new Date(tooltip.demande.dateFin).toLocaleDateString('fr-FR')}
          </p>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
            ⏱ {tooltip.demande.dureeJours} jour{tooltip.demande.dureeJours > 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
};

export default CalendrierConges;
