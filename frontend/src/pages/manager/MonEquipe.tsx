import React, { useEffect, useState } from 'react';
import { managerAPI } from '../../api';
import { Utilisateur } from '../../types';
import { Loader, EmptyState, formatDate } from '../../components/Utils';
import toast from 'react-hot-toast';

const MonEquipe = () => {
  const [equipe, setEquipe] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    managerAPI.getMonEquipe()
      .then(res => setEquipe(res.data))
      .catch(() => toast.error('Impossible de charger l\'équipe'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>👥 Mon équipe</h1>
          <p>Liste des collaborateurs rattachés à votre département</p>
        </div>
      </div>

      <div className="card">
        {equipe.length === 0 ? (
          <EmptyState icon="👥" title="Aucun membre" desc="Vous n'avez pas de collaborateurs rattachés pour le moment." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Matricule</th>
                  <th>Nom & Prénom</th>
                  <th>Email</th>
                  <th>Poste</th>
                  <th>Date d'entrée</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {equipe.map(emp => (
                  <tr key={emp.id}>
                    <td><span style={{ fontWeight: 600 }}>{emp.matricule || '—'}</span></td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {emp.prenom} {emp.nom}
                      </span>
                    </td>
                    <td>{emp.email}</td>
                    <td>{emp.poste || '—'}</td>
                    <td>{formatDate(emp.dateEntree)}</td>
                    <td>
                      <span className={`badge ${emp.statut === 'ACTIF' ? 'badge-dark-success' : 'badge-dark-danger'}`}>
                        {emp.statut}
                      </span>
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

export default MonEquipe;
