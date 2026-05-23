import React, { useEffect, useState } from 'react';
import { employeAPI } from '../../api';
import { DemandeConge } from '../../types';
import { StatutBadge, formatDate, Loader, EmptyState } from '../../components/Utils';
import { XCircle, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

const MesDemandes = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filtre, setFiltre]     = useState<string>('TOUS');
  const [detail, setDetail]     = useState<DemandeConge | null>(null);

  const load = () => {
    setLoading(true);
    employeAPI.getMesDemandes()
      .then(r => setDemandes(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const annuler = async (id: string) => {
    if (!window.confirm('Confirmer l\'annulation ?')) return;
    try {
      await employeAPI.annulerDemande(id);
      toast.success('Demande annulée');
      load();
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Erreur lors de l\'annulation');
    }
  };

  const filtres = ['TOUS','EN_ATTENTE_MANAGER','EN_ATTENTE_RH','APPROUVE','REFUSE','ANNULE'];
  const filtreLabel: Record<string,string> = {
    TOUS:'Toutes', EN_ATTENTE_MANAGER:'Attente Manager',
    EN_ATTENTE_RH:'Attente RH', APPROUVE:'Approuvées',
    REFUSE:'Refusées', ANNULE:'Annulées',
  };
  const displayed = filtre === 'TOUS' ? demandes : demandes.filter(d => d.statut === filtre);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📋 Mes demandes de congé</h1>
          <p>{demandes.length} demande{demandes.length > 1 ? 's' : ''} au total</p>
        </div>
      </div>

      {/* Filtres */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {filtres.map(f => (
          <button key={f} onClick={() => setFiltre(f)}
            className={`btn btn-sm ${filtre === f ? 'btn-primary' : 'btn-ghost'}`}>
            {filtreLabel[f]}
            {f !== 'TOUS' && <span style={{ marginLeft: 4, fontSize: 11, opacity: 0.8 }}>
              ({demandes.filter(d => d.statut === f).length})
            </span>}
          </button>
        ))}
      </div>

      <div className="card">
        {displayed.length === 0 ? (
          <EmptyState icon="📝" title="Aucune demande" desc="Aucune demande dans cette catégorie" />
        ) : (
          <div className="table-container">
            <table>
              <thead><tr>
                <th>Type</th><th>Du</th><th>Au</th><th>Durée</th>
                <th>Statut</th><th>Manager</th><th>Créée le</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {displayed.map(d => (
                  <tr key={d.id}>
                    <td><span style={{ fontWeight: 600, color: d.typeCongeColor || 'var(--primary-light)' }}>●</span>{' '}{d.typeCongeLibelle}</td>
                    <td>{formatDate(d.dateDebut)}</td>
                    <td>{formatDate(d.dateFin)}</td>
                    <td><span className="badge badge-dark-gray">{d.dureeJours}j</span></td>
                    <td><StatutBadge statut={d.statut} /></td>
                    <td style={{ fontSize: 12 }}>{d.managerNom || '—'}</td>
                    <td style={{ fontSize: 12 }}>{formatDate(d.createdAt)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm btn-icon" title="Détail" onClick={() => setDetail(d)}><Eye size={14}/></button>
                        {(d.statut === 'EN_ATTENTE_MANAGER' || d.statut === 'EN_ATTENTE_RH') && (
                          <button className="btn btn-danger btn-sm btn-icon" title="Annuler" onClick={() => annuler(d.id)}><XCircle size={14}/></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal détail */}
      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Détail de la demande</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setDetail(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  ['Type', detail.typeCongeLibelle],
                  ['Statut', ''],
                  ['Du', formatDate(detail.dateDebut)],
                  ['Au', formatDate(detail.dateFin)],
                  ['Durée', `${detail.dureeJours} jour(s)`],
                  ['Manager', detail.managerNom || '—'],
                  ['Soumise le', formatDate(detail.createdAt)],
                  ['Traitée le', formatDate(detail.dateTraitement)],
                ].map(([label, val]) => (
                  <div key={label}>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, textTransform: 'uppercase' }}>{label}</p>
                    {label === 'Statut'
                      ? <StatutBadge statut={detail.statut} />
                      : <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{val}</p>}
                  </div>
                ))}
              </div>
              {detail.commentaire && (
                <div style={{ marginTop: 16, padding: 12, background: 'rgba(255,255,255,0.03)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>COMMENTAIRE</p>
                  <p style={{ fontSize: 13 }}>{detail.commentaire}</p>
                </div>
              )}
              {detail.motifRefus && (
                <div style={{ marginTop: 12, padding: 12, background: 'rgba(239,68,68,0.08)', borderRadius: 8, border: '1px solid rgba(239,68,68,0.2)' }}>
                  <p style={{ fontSize: 11, color: 'var(--danger)', marginBottom: 4 }}>MOTIF DE REFUS</p>
                  <p style={{ fontSize: 13, color: 'var(--text-primary)' }}>{detail.motifRefus}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MesDemandes;
