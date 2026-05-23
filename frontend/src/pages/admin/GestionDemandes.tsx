import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { DemandeConge } from '../../types';
import { Loader, EmptyState, formatDate, StatutBadge } from '../../components/Utils';
import toast from 'react-hot-toast';

const GestionDemandes = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading] = useState(true);
  const [refusalModal, setRefusalModal] = useState<string | null>(null);
  const [motif, setMotif] = useState('');
  const [filtre, setFiltre] = useState<'TOUTES' | 'EN_ATTENTE_RH'>('EN_ATTENTE_RH');

  const loadDemandes = () => {
    setLoading(true);
    const apiCall = filtre === 'EN_ATTENTE_RH' ? adminAPI.getDemandesAttenteRH() : adminAPI.getToutesDemandes();
    apiCall
      .then(res => setDemandes(res.data))
      .catch(() => toast.error('Erreur lors du chargement des demandes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDemandes();
  }, [filtre]);

  const handleApprove = async (id: string) => {
    try {
      await adminAPI.approuver(id);
      toast.success('Demande approuvée avec succès');
      loadDemandes();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'approbation');
    }
  };

  const handleRefuse = async () => {
    if (!refusalModal) return;
    if (!motif.trim()) {
      toast.error('Le motif de refus est obligatoire');
      return;
    }

    try {
      await adminAPI.refuser(refusalModal, motif);
      toast.success('Demande refusée');
      setRefusalModal(null);
      setMotif('');
      loadDemandes();
    } catch {
      toast.error('Erreur lors du refus');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📋 Gestion des demandes de congé</h1>
          <p>Validez les demandes ou consultez l'historique complet</p>
        </div>
      </div>

      <div className="tabs">
        <button
          className={`tab ${filtre === 'EN_ATTENTE_RH' ? 'active' : ''}`}
          onClick={() => setFiltre('EN_ATTENTE_RH')}
        >
          En attente RH
        </button>
        <button
          className={`tab ${filtre === 'TOUTES' ? 'active' : ''}`}
          onClick={() => setFiltre('TOUTES')}
        >
          Toutes les demandes
        </button>
      </div>

      <div className="card">
        {demandes.length === 0 ? (
          <EmptyState icon="📋" title="Aucune demande" desc="Aucune demande de congé trouvée." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Département</th>
                  <th>Type</th>
                  <th>Période</th>
                  <th>Durée</th>
                  <th>Statut</th>
                  <th>Actions</th>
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
                    <td>{d.employeDepartement || '—'}</td>
                    <td>{d.typeCongeLibelle}</td>
                    <td>{formatDate(d.dateDebut)} au {formatDate(d.dateFin)}</td>
                    <td><span className="badge badge-dark-gray">{d.dureeJours}j</span></td>
                    <td><StatutBadge statut={d.statut} /></td>
                    <td>
                      {d.statut === 'EN_ATTENTE_RH' ? (
                        <div className="flex gap-2">
                          <button className="btn btn-success btn-sm" onClick={() => handleApprove(d.id)}>
                            Approuver
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => setRefusalModal(d.id)}>
                            Refuser
                          </button>
                        </div>
                      ) : (
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Traitée</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {refusalModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Refuser la demande</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setRefusalModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Motif du refus</label>
                <textarea
                  className="form-control"
                  rows={4}
                  placeholder="Expliquez la raison du refus..."
                  value={motif}
                  onChange={e => setMotif(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setRefusalModal(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={handleRefuse}>Confirmer le refus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionDemandes;
