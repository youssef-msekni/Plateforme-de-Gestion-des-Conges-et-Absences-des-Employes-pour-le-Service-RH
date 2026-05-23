import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { DemandeConge } from '../../types';
import { Loader, EmptyState } from '../../components/Utils';
import CalendrierConges from '../../components/CalendrierConges';
import toast from 'react-hot-toast';

/**
 * Page Calendrier — Vue Admin RH.
 * Affiche les congés APPROUVÉ de TOUS les utilisateurs de la plateforme
 * dans une interface calendrier mensuelle interactive.
 * Permet de voir en un coup d'oeil les absences planifiées à l'échelle de l'entreprise.
 */
const CalendrierGlobal = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filtre, setFiltre]     = useState<'tous' | string>('tous');
  const [stats, setStats]       = useState({ total: 0, personnes: 0, departments: 0 });

  // Liste des types de congé présents pour le filtre
  const typesConge = Array.from(new Set(demandes.map(d => d.typeCongeLibelle))).sort();

  useEffect(() => {
    adminAPI.getToutesDemandes()
      .then(res => {
        const approuvees = (res.data as DemandeConge[]).filter(d => d.statut === 'APPROUVE');
        setDemandes(approuvees);

        const personnes     = new Set(approuvees.map(d => d.employeId)).size;
        const departments   = new Set(approuvees.map(d => d.employeDepartement).filter(Boolean)).size;
        setStats({ total: approuvees.length, personnes, departments });
      })
      .catch(() => toast.error('Impossible de charger le calendrier global'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  // Filtre par type de congé
  const demandesFiltrees = filtre === 'tous'
    ? demandes
    : demandes.filter(d => d.typeCongeLibelle === filtre);

  return (
    <div>
      {/* Header */}
      <div className="topbar">
        <div className="page-title">
          <h1>🗓️ Calendrier Global des Congés</h1>
          <p>Vue d'ensemble des absences approuvées à l'échelle de l'entreprise</p>
        </div>

        {/* Filtre par type de congé */}
        <div className="topbar-actions">
          <select
            className="form-control"
            style={{ width: 200 }}
            value={filtre}
            onChange={e => setFiltre(e.target.value)}
          >
            <option value="tous">Tous les types</option>
            {typesConge.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', maxWidth: 700, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Congés approuvés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon primary">👤</div>
          <div>
            <div className="stat-value">{stats.personnes}</div>
            <div className="stat-label">Employé(s) concernés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon info">🏢</div>
          <div>
            <div className="stat-value">{stats.departments}</div>
            <div className="stat-label">Département(s)</div>
          </div>
        </div>
      </div>

      {/* Info filtre actif */}
      {filtre !== 'tous' && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '10px 16px', marginBottom: 20,
          background: 'rgba(99,102,241,0.08)', borderRadius: 8,
          border: '1px solid rgba(99,102,241,0.25)',
        }}>
          <span style={{ fontSize: 13, color: 'var(--primary-light)' }}>
            🔍 Filtrage actif : <strong>{filtre}</strong> — {demandesFiltrees.length} congé(s)
          </span>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setFiltre('tous')}
            style={{ marginLeft: 'auto', fontSize: 11 }}
          >
            Effacer le filtre
          </button>
        </div>
      )}

      {demandesFiltrees.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="🗓️"
            title="Aucun congé approuvé"
            desc={filtre !== 'tous'
              ? `Aucun congé de type "${filtre}" n'a été approuvé.`
              : "Aucun congé n'a encore été approuvé sur la plateforme."}
          />
        </div>
      ) : (
        <CalendrierConges
          demandes={demandesFiltrees}
          title="Calendrier global — Tous employés"
        />
      )}
    </div>
  );
};

export default CalendrierGlobal;
