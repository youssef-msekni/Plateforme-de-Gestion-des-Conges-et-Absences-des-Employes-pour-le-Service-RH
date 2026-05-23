import React, { useEffect, useState } from 'react';
import { managerAPI } from '../../api';
import { DemandeConge } from '../../types';
import { Loader, EmptyState, formatDate } from '../../components/Utils';
import toast from 'react-hot-toast';

const DemandesAttente = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading] = useState(true);
  const [refusalModal, setRefusalModal] = useState<string | null>(null);
  const [motif, setMotif] = useState('');

  const fetchDemandes = () => {
    setLoading(true);
    managerAPI.getDemandesEnAttente()
      .then(res => setDemandes(res.data))
      .catch(() => toast.error('Erreur de chargement des demandes'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDemandes();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      await managerAPI.approuver(id);
      toast.success('Demande approuvée (en attente RH)');
      fetchDemandes();
    } catch {
      toast.error('Erreur lors de l\'approbation');
    }
  };

  const handleRefuse = async () => {
    if (!refusalModal) return;
    if (!motif.trim()) {
      toast.error('Le motif de refus est obligatoire');
      return;
    }

    try {
      await managerAPI.refuser(refusalModal, motif);
      toast.success('Demande refusée');
      setRefusalModal(null);
      setMotif('');
      fetchDemandes();
    } catch {
      toast.error('Erreur lors du refus');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>⏳ Demandes à valider</h1>
          <p>Examinez et validez les demandes de congé de vos collaborateurs</p>
        </div>
      </div>

      <div className="card">
        {demandes.length === 0 ? (
          <EmptyState icon="🎉" title="Tout est à jour !" desc="Aucune demande de congé en attente de votre validation." />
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
                  <th>Commentaire</th>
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
                    <td style={{ maxWidth: '200px' }} className="truncate" title={d.commentaire}>
                      {d.commentaire || '—'}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-success btn-sm" onClick={() => handleApprove(d.id)}>
                          Approuver
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => setRefusalModal(d.id)}>
                          Refuser
                        </button>
                      </div>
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
                  placeholder="Expliquez la raison du refus (obligatoire)..."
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

export default DemandesAttente;
