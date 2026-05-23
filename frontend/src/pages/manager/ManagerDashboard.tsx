import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { managerAPI } from '../../api';
import { DemandeConge, Utilisateur } from '../../types';
import { StatutBadge, formatDate, Loader } from '../../components/Utils';
import { ClipboardList, Users, CheckCircle, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const ManagerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [demandesEnAttente, setDemandesEnAttente] = useState<DemandeConge[]>([]);
  const [equipe, setEquipe] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      managerAPI.getDemandesEnAttente(),
      managerAPI.getMonEquipe()
    ])
      .then(([dRes, eRes]) => {
        setDemandesEnAttente(dRes.data);
        setEquipe(eRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>💼 Tableau de bord Manager</h1>
          <p>Espace de validation et de suivi de vos collaborateurs</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon warning"><ClipboardList size={22}/></div>
          <div>
            <div className="stat-value">{demandesEnAttente.length}</div>
            <div className="stat-label">À valider</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon primary"><Users size={22}/></div>
          <div>
            <div className="stat-value">{equipe.length}</div>
            <div className="stat-label">Membres de l'équipe</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-header">
          <h2 className="card-title">⏳ Demandes en attente d'approbation</h2>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/manager/demandes-attente')}>
            Tout traiter
          </button>
        </div>

        {demandesEnAttente.length === 0 ? (
          <p className="text-muted">Aucune demande en attente de validation.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Type</th>
                  <th>Du</th>
                  <th>Au</th>
                  <th>Durée</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {demandesEnAttente.map(d => (
                  <tr key={d.id}>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {d.employePrenom} {d.employeNom}
                      </span>
                    </td>
                    <td>{d.typeCongeLibelle}</td>
                    <td>{formatDate(d.dateDebut)}</td>
                    <td>{formatDate(d.dateFin)}</td>
                    <td><span className="badge badge-dark-gray">{d.dureeJours}j</span></td>
                    <td>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/manager/demandes-attente')}>
                        Traiter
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

export default ManagerDashboard;
