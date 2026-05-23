import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { Utilisateur } from '../../types';
import { Loader, EmptyState } from '../../components/Utils';
import { UserPlus, ToggleLeft, ToggleRight } from 'lucide-react';
import toast from 'react-hot-toast';

const GestionManagers = () => {
  const [managers, setManagers] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    departement: '',
    niveauHierarchique: 1
  });

  const loadManagers = () => {
    setLoading(true);
    adminAPI.getManagers()
      .then(res => setManagers(res.data))
      .catch(() => toast.error('Erreur lors du chargement des managers'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadManagers();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      if (currentStatus === 'ACTIF') {
        await adminAPI.desactiver(id);
        toast.success('Manager désactivé');
      } else {
        await adminAPI.activer(id);
        toast.success('Manager activé');
      }
      loadManagers();
    } catch {
      toast.error('Erreur lors du changement de statut');
    }
  };

  const handleAddManager = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.creerManager(form);
      toast.success('Manager créé avec succès');
      setShowAddModal(false);
      setForm({
        nom: '', prenom: '', email: '', password: '',
        departement: '', niveauHierarchique: 1
      });
      loadManagers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la création');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>🧑‍💼 Gestion des Managers</h1>
          <p>Supervisez les comptes des responsables d'équipes et chefs de service</p>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <UserPlus size={16}/> Nouveau Manager
          </button>
        </div>
      </div>

      <div className="card">
        {managers.length === 0 ? (
          <EmptyState icon="🧑‍💼" title="Aucun manager" desc="Commencez par ajouter un manager à la plateforme." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Nom & Prénom</th>
                  <th>Email</th>
                  <th>Département géré</th>
                  <th>Niveau Hiérarchique</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {managers.map(man => (
                  <tr key={man.id}>
                    <td><span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{man.prenom} {man.nom}</span></td>
                    <td>{man.email}</td>
                    <td><span className="badge badge-dark-info">{man.departement || 'Non défini'}</span></td>
                    <td>Niveau {man.niveauHierarchique}</td>
                    <td>
                      <span className={`badge ${man.statut === 'ACTIF' ? 'badge-dark-success' : 'badge-dark-danger'}`}>
                        {man.statut}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm btn-icon"
                        onClick={() => handleToggleStatus(man.id, man.statut)}
                        title={man.statut === 'ACTIF' ? 'Désactiver' : 'Activer'}
                      >
                        {man.statut === 'ACTIF' ? <ToggleRight size={18} className="text-success" /> : <ToggleLeft size={18} className="text-danger" />}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Ajout */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Nouveau Manager</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddManager}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Nom</label>
                    <input type="text" className="form-control" required value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Prénom</label>
                    <input type="text" className="form-control" required value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Mot de passe initial</label>
                  <input type="password" className="form-control" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Département géré</label>
                    <input type="text" className="form-control" required value={form.departement} onChange={e => setForm({ ...form, departement: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Niveau Hiérarchique</label>
                    <input type="number" min="1" className="form-control" required value={form.niveauHierarchique} onChange={e => setForm({ ...form, niveauHierarchique: parseInt(e.target.value) })} />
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

export default GestionManagers;
