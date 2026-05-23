import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { Loader, EmptyState, formatDate } from '../../components/Utils';
import { Plus, Trash } from 'lucide-react';
import toast from 'react-hot-toast';

interface JourFerie {
  id: string;
  libelle: string;
  date: string;
}

const JoursFeries = () => {
  const [jours, setJours] = useState<JourFerie[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [annee, setAnnee] = useState(new Date().getFullYear());

  const [form, setForm] = useState({
    libelle: '',
    date: ''
  });

  const loadJours = () => {
    setLoading(true);
    adminAPI.getJoursFeries(annee)
      .then(res => setJours(res.data))
      .catch(() => toast.error('Erreur lors du chargement des jours fériés'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadJours();
  }, [annee]);

  const handleAddJour = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.ajouterJourFerie(form);
      toast.success('Jour férié ajouté');
      setShowAddModal(false);
      setForm({ libelle: '', date: '' });
      loadJours();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur d\'ajout');
    }
  };

  const handleDeleteJour = async (id: string) => {
    if (!window.confirm('Supprimer ce jour férié ?')) return;
    try {
      await adminAPI.supprimerJourFerie(id);
      toast.success('Jour férié supprimé');
      loadJours();
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📅 Jours Fériés</h1>
          <p>Configurez les jours fériés système pour le calcul automatique des durées de congés</p>
        </div>
        <div className="topbar-actions" style={{ display: 'flex', gap: 12 }}>
          <select
            className="form-control"
            style={{ width: '100px' }}
            value={annee}
            onChange={e => setAnnee(parseInt(e.target.value))}
          >
            {[annee - 1, annee, annee + 1].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={16}/> Ajouter
          </button>
        </div>
      </div>

      <div className="card">
        {jours.length === 0 ? (
          <EmptyState icon="📅" title="Aucun jour férié" desc={`Aucun jour férié configuré pour l'année ${annee}.`} />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Libellé</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {jours.map(j => (
                  <tr key={j.id}>
                    <td><span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{formatDate(j.date)}</span></td>
                    <td>{j.libelle}</td>
                    <td>
                      <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDeleteJour(j.id)}>
                        <Trash size={14}/>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Ajouter un jour férié</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddJour}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Libellé</label>
                  <input type="text" className="form-control" required placeholder="ex: Noël, Fête du Travail" value={form.libelle} onChange={e => setForm({ ...form, libelle: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" className="form-control" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAddModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary">Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JoursFeries;
