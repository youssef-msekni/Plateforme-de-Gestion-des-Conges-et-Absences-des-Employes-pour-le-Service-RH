import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { Stats, DemandeConge } from '../../types';
import { Loader, formatDate, StatutBadge } from '../../components/Utils';
import { CalendarDays, Clock, CheckCircle, XCircle, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats | null>(null);
  const [pendingDemandes, setPendingDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      adminAPI.getStatistiques(),
      adminAPI.getDemandesAttenteRH()
    ])
      .then(([statsRes, pendingRes]) => {
        setStats(statsRes.data);
        setPendingDemandes(pendingRes.data);
      })
      .catch(() => toast.error('Erreur lors du chargement des statistiques'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>👑 Espace Administrateur RH</h1>
          <p>Gestion globale des soldes, validations et paramétrages système</p>
        </div>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon primary"><CalendarDays size={22}/></div>
            <div>
              <div className="stat-value">{stats.totalDemandes}</div>
              <div className="stat-label">Total demandes</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon warning"><Clock size={22}/></div>
            <div>
              <div className="stat-value">{stats.enAttente}</div>
              <div className="stat-label">En attente (Total)</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon success"><CheckCircle size={22}/></div>
            <div>
              <div className="stat-value">{stats.approuvees}</div>
              <div className="stat-label">Approuvées</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon info"><Users size={22}/></div>
            <div>
              <div className="stat-value">{stats.totalEmployes}</div>
              <div className="stat-label">Total employés</div>
            </div>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h2 className="card-title">🔵 Demandes en attente de validation RH</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/admin/demandes')}>
            Gérer les demandes
          </button>
        </div>

        {pendingDemandes.length === 0 ? (
          <p className="text-muted">Aucune demande en attente de validation RH.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Département</th>
                  <th>Type</th>
                  <th>Du</th>
                  <th>Au</th>
                  <th>Durée</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingDemandes.map(d => (
                  <tr key={d.id}>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {d.employePrenom} {d.employeNom}
                      </span>
                    </td>
                    <td>{d.employeDepartement || '—'}</td>
                    <td>{d.typeCongeLibelle}</td>
                    <td>{formatDate(d.dateDebut)}</td>
                    <td>{formatDate(d.dateFin)}</td>
                    <td><span className="badge badge-dark-gray">{d.dureeJours}j</span></td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/admin/demandes')}>
                        Valider
                      </button>
                    </td>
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

export default AdminDashboard;
