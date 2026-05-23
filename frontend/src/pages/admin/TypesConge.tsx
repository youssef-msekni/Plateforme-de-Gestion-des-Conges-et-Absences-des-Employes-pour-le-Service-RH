import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { TypeConge } from '../../types';
import { Loader, EmptyState } from '../../components/Utils';
import { Settings, Plus, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const TypesConge = () => {
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingType, setEditingType] = useState<TypeConge | null>(null);

  // Formulaire type de congé
  const [form, setForm] = useState({
    libelle: '',
    couleur: '#3B82F6',
    nombreJours: 25,
    genre: 'masculin',
    justificatifRequis: false,
    delaiPrevenance: 0,
    actif: true
  });

  const loadTypes = () => {
    setLoading(true);
    adminAPI.getTypesConge()
      .then(res => setTypes(res.data))
      .catch(() => toast.error('Erreur lors du chargement des types de congé'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTypes();
  }, []);

  const handleSaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingType) {
        await adminAPI.majTypeConge(editingType.id, form);
        toast.success('Type de congé modifié');
      } else {
        await adminAPI.creerTypeConge(form);
        toast.success('Type de congé créé');
      }
      setShowAddModal(false);
      setEditingType(null);
      setForm({
        libelle: '', couleur: '#3B82F6', nombreJours: 25,
        genre: 'masculin', justificatifRequis: false, delaiPrevenance: 0, actif: true
      });
      loadTypes();
    } catch {
      toast.error('Erreur d\'enregistrement');
    }
  };

  const startEdit = (type: TypeConge) => {
    setEditingType(type);
    setForm({
      libelle: type.libelle,
      couleur: type.couleur,
      nombreJours: type.nombreJours,
      genre: type.genre,
      justificatifRequis: type.justificatifRequis,
      delaiPrevenance: type.delaiPrevenance,
      actif: type.actif
    });
    setShowAddModal(true);
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>⚙️ Paramétrage des Types de Congé</h1>
          <p>Configurez les droits, les quotas annuels et les règles d'absence</p>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => { setEditingType(null); setShowAddModal(true); }}>
            <Plus size={16}/> Nouveau Type
          </button>
        </div>
      </div>

      <div className="card">
        {types.length === 0 ? (
          <EmptyState icon="⚙️" title="Aucun type de congé" desc="Commencez par en ajouter un." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Libellé</th>
                  <th>Genre</th>
                  <th>Quota annuel</th>
                  <th>Justificatif requis</th>
                  <th>Délai prévenance</th>
                  <th>État</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {types.map(t => (
                  <tr key={t.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span style={{
                          display: 'inline-block',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: t.couleur || 'var(--primary)'
                        }} />
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {t.libelle}
                        </span>
                      </div>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{t.genre}</td>
                    <td>{t.nombreJours} jours</td>
                    <td>{t.justificatifRequis ? '⚠️ Oui' : 'Non'}</td>
                    <td>{t.delaiPrevenance > 0 ? `${t.delaiPrevenance} jours` : 'Aucun'}</td>
                    <td>
                      <span className={`badge ${t.actif ? 'badge-dark-success' : 'badge-dark-danger'}`}>
                        {t.actif ? 'Actif' : 'Inactif'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm btn-icon" onClick={() => startEdit(t)}>
                        <Edit size={14}/>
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
              <h3 className="modal-title">{editingType ? 'Modifier Type' : 'Nouveau Type de Congé'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSaveType}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Libellé</label>
                  <input type="text" className="form-control" required value={form.libelle} onChange={e => setForm({ ...form, libelle: e.target.value })} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Couleur (Hex)</label>
                    <input type="color" className="form-control" style={{ height: '40px', padding: '2px' }} value={form.couleur} onChange={e => setForm({ ...form, couleur: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quota annuel (jours)</label>
                    <input type="number" className="form-control" required value={form.nombreJours} onChange={e => setForm({ ...form, nombreJours: parseInt(e.target.value) })} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Genre</label>
                    <select className="form-control" value={form.genre} onChange={e => setForm({ ...form, genre: e.target.value })}>
                      <option value="masculin">Masculin (ex: un RTT)</option>
                      <option value="féminin">Féminin (ex: une maladie)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Délai prévenance (jours)</label>
                    <input type="number" min="0" className="form-control" required value={form.delaiPrevenance} onChange={e => setForm({ ...form, delaiPrevenance: parseInt(e.target.value) })} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                    <input type="checkbox" id="justif" checked={form.justificatifRequis} onChange={e => setForm({ ...form, justificatifRequis: e.target.checked })} />
                    <label htmlFor="justif" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Justificatif requis</label>
                  </div>
                  <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                    <input type="checkbox" id="actif" checked={form.actif} onChange={e => setForm({ ...form, actif: e.target.checked })} />
                    <label htmlFor="actif" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Actif</label>
                  </div>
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

export default TypesConge;
