import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { employeAPI } from '../../api';
import { SoldeConge, DemandeConge } from '../../types';
import { StatutBadge, formatDate, Loader, EmptyState } from '../../components/Utils';
import { CalendarDays, TrendingUp, Clock, CheckCircle, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/**
 * Dashboard Employé — Vue d'ensemble : soldes, dernières demandes, stats rapides.
 */
const EmployeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [soldes, setSoldes]     = useState<SoldeConge[]>([]);
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([employeAPI.getMesSoldes(), employeAPI.getMesDemandes()])
      .then(([s, d]) => { setSoldes(s.data); setDemandes(d.data); })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const approuvees  = demandes.filter(d => d.statut === 'APPROUVE').length;
  const enAttente   = demandes.filter(d => d.statut.startsWith('EN_ATTENTE')).length;
  const dernières   = [...demandes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);

  return (
    <div>
      {/* Header */}
      <div className="topbar">
        <div className="page-title">
          <h1>👋 Bonjour, {user?.prenom} !</h1>
          <p>Voici un résumé de vos congés et absences</p>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => navigate('/employe/nouvelle')}>
            <Plus size={16}/> Nouvelle demande
          </button>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary"><CalendarDays size={22}/></div>
          <div><div className="stat-value">{demandes.length}</div><div className="stat-label">Total demandes</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning"><Clock size={22}/></div>
          <div><div className="stat-value">{enAttente}</div><div className="stat-label">En attente</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success"><CheckCircle size={22}/></div>
          <div><div className="stat-value">{approuvees}</div><div className="stat-label">Approuvées</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon info"><TrendingUp size={22}/></div>
          <div>
            <div className="stat-value">
              {soldes.find(s => s.typeCongeLibelle === 'Congé Annuel')?.soldeRestant ?? '-'}
            </div>
            <div className="stat-label">Jours CA restants</div>
          </div>
        </div>
      </div>

      {/* Soldes */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h2 className="card-title">💰 Mes soldes de congé {new Date().getFullYear()}</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/employe/soldes')}>Voir tout</button>
        </div>
        {soldes.length === 0 ? (
          <EmptyState icon="📊" title="Aucun solde disponible" />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            {soldes.map(s => {
              const pct = s.soldeInitial > 0 ? (s.soldeRestant / s.soldeInitial) * 100 : 0;
              return (
                <div key={s.id} style={{ padding: 16, background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{s.typeCongeLibelle}</span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: s.typeCongeColor || 'var(--primary-light)' }}>{s.soldeRestant}j</span>
                  </div>
                  <div className="progress-bar-container">
                    <div className="progress-bar" style={{ width: `${pct}%`, background: s.typeCongeColor || 'var(--primary)' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: 'var(--text-muted)' }}>
                    <span>Consommé : {s.soldeConsomme}j</span>
                    <span>Initial : {s.soldeInitial}j</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dernières demandes */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📋 Dernières demandes</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/employe/demandes')}>Voir tout</button>
        </div>
        {dernières.length === 0 ? (
          <EmptyState icon="📝" title="Aucune demande" desc="Soumettez votre première demande de congé" />
        ) : (
          <div className="table-container">
            <table>
              <thead><tr>
                <th>Type</th><th>Période</th><th>Durée</th><th>Statut</th><th>Date demande</th>
              </tr></thead>
              <tbody>
                {dernières.map(d => (
                  <tr key={d.id}>
                    <td><span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{d.typeCongeLibelle}</span></td>
                    <td>{formatDate(d.dateDebut)} → {formatDate(d.dateFin)}</td>
                    <td><span className="badge badge-dark-gray">{d.dureeJours} jour{d.dureeJours > 1 ? 's' : ''}</span></td>
                    <td><StatutBadge statut={d.statut} /></td>
                    <td style={{ fontSize: 12 }}>{formatDate(d.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeDashboard;
