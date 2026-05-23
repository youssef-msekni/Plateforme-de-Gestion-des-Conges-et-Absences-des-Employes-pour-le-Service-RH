import React, { useEffect, useState } from 'react';
import { managerAPI } from '../../api';
import { DemandeConge } from '../../types';
import { Loader, EmptyState, formatDate, StatutBadge } from '../../components/Utils';
import toast from 'react-hot-toast';

const ToutesDemandes = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    managerAPI.getToutesDemandes()
      .then(res => setDemandes(res.data))
      .catch(() => toast.error('Erreur lors du chargement de l\'historique'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📋 Toutes les demandes de l'équipe</h1>
          <p>Historique et suivi global de l'état des demandes des collaborateurs</p>
        </div>
      </div>

      <div className="card">
        {demandes.length === 0 ? (
          <EmptyState icon="📋" title="Aucune demande" desc="Aucune demande de congé enregistrée pour votre équipe." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Collaborateur</th>
                  <th>Type</th>
                  <th>Du</th>
                  <th>Au</th>
                  <th>Durée</th>
                  <th>Statut</th>
                  <th>Date de demande</th>
                </tr>
              </thead>
              <tbody>
                {demandes.map(d => (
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
                    <td><StatutBadge statut={d.statut} /></td>
                    <td>{formatDate(d.createdAt)}</td>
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

export default ToutesDemandes;
