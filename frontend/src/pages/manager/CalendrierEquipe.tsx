import React, { useEffect, useState } from 'react';
import { managerAPI } from '../../api';
import { DemandeConge } from '../../types';
import { Loader, EmptyState } from '../../components/Utils';
import CalendrierConges from '../../components/CalendrierConges';
import toast from 'react-hot-toast';

/**
 * Page Calendrier — Vue Manager.
 * Affiche les congés APPROUVÉ des membres de son équipe
 * dans une interface calendrier mensuelle interactive.
 */
const CalendrierEquipe = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading]   = useState(true);
  const [stats, setStats]       = useState({ total: 0, personnes: 0 });

  useEffect(() => {
    managerAPI.getToutesDemandes()
      .then(res => {
        // Seules les demandes APPROUVÉES sont affichées dans le calendrier
        const approuvees = (res.data as DemandeConge[]).filter(d => d.statut === 'APPROUVE');
        setDemandes(approuvees);

        // Calcul des stats
        const personnesUniques = new Set(approuvees.map(d => d.employeId)).size;
        setStats({ total: approuvees.length, personnes: personnesUniques });
      })
      .catch(() => toast.error('Impossible de charger le calendrier'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      {/* Header */}
      <div className="topbar">
        <div className="page-title">
          <h1>📅 Calendrier de l'équipe</h1>
          <p>Visualisez les absences planifiées de vos collaborateurs</p>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', maxWidth: 500, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Congés approuvés</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon info">👥</div>
          <div>
            <div className="stat-value">{stats.personnes}</div>
            <div className="stat-label">Collaborateur(s)</div>
          </div>
        </div>
      </div>

      {demandes.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="📅"
            title="Aucun congé approuvé"
            desc="Quand vos collaborateurs auront des congés validés, ils apparaîtront ici."
          />
        </div>
      ) : (
        <CalendrierConges
          demandes={demandes}
          title="Calendrier des congés — Équipe"
        />
      )}
    </div>
  );
};

export default CalendrierEquipe;
