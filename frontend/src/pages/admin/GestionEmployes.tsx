import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { Utilisateur, SoldeConge, TypeConge } from '../../types';
import { Loader, EmptyState, formatDate } from '../../components/Utils';
import { UserPlus, ToggleLeft, ToggleRight, Edit } from 'lucide-react';
import toast from 'react-hot-toast';

const GestionEmployes = () => {
  const [employes, setEmployes] = useState<Utilisateur[]>([]);
  const [managers, setManagers] = useState<Utilisateur[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState<string | null>(null);
  const [selectedSoldes, setSelectedSoldes] = useState<SoldeConge[]>([]);
  const [typesConge, setTypesConge] = useState<TypeConge[]>([]);

  // Formulaire ajout
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    matricule: '',
    poste: '',
    departement: '',
    dateEntree: '',
    managerId: ''
  });

  const loadData = () => {
    setLoading(true);
    Promise.all([
      adminAPI.getEmployes(),
      adminAPI.getManagers(),
      adminAPI.getTypesConge()
    ])
      .then(([empRes, manRes, typeRes]) => {
        setEmployes(empRes.data);
        setManagers(manRes.data);
        setTypesConge(typeRes.data);
      })
      .catch(() => toast.error('Erreur de chargement des données'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      if (currentStatus === 'ACTIF') {
        await adminAPI.desactiver(id);
        toast.success('Compte désactivé');
      } else {
        await adminAPI.activer(id);
        toast.success('Compte activé');
      }
      loadData();
    } catch {
      toast.error('Erreur lors du changement de statut');
    }
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.creerEmploye(form);
      toast.success('Employé créé avec succès');
      setShowAddModal(false);
      setForm({
        nom: '', prenom: '', email: '', password: '',
        matricule: '', poste: '', departement: '', dateEntree: '', managerId: ''
      });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const handleViewBalances = (employeId: string) => {
    adminAPI.getSoldesEmploye(employeId)
      .then(res => {
        setSelectedSoldes(res.data);
        setShowBalanceModal(employeId);
      })
      .catch(() => toast.error('Impossible de charger les soldes'));
  };

  const handleAdjustBalance = async (typeCongeId: string, nouveauSolde: number) => {
    if (!showBalanceModal) return;
    try {
      await adminAPI.ajusterSolde(showBalanceModal, typeCongeId, nouveauSolde);
      toast.success('Solde mis à jour');
      // Recharger les soldes
      handleViewBalances(showBalanceModal);
    } catch {
      toast.error('Erreur de mise à jour du solde');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>👤 Gestion des Employés</h1>
          <p>Créez, désactivez ou ajustez les comptes de vos collaborateurs</p>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <UserPlus size={16}/> Nouvel Employé
          </button>
        </div>
      </div>

      <div className="card">
        {employes.length === 0 ? (
          <EmptyState icon="👤" title="Aucun employé" desc="Commencez par ajouter un employé à la plateforme." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Matricule</th>
                  <th>Nom & Prénom</th>
                  <th>Email</th>
                  <th>Département</th>
                  <th>Manager</th>
                  <th>Date d'entrée</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employes.map(emp => (
                  <tr key={emp.id}>
                    <td><span style={{ fontWeight: 600 }}>{emp.matricule || '—'}</span></td>
                    <td><span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{emp.prenom} {emp.nom}</span></td>
                    <td>{emp.email}</td>
                    <td>{emp.departement || '—'}</td>
                    <td>{emp.managerNom || '—'}</td>
                    <td>{formatDate(emp.dateEntree)}</td>
                    <td>
                      <span className={`badge ${emp.statut === 'ACTIF' ? 'badge-dark-success' : 'badge-dark-danger'}`}>
                        {emp.statut}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-sm" title="Ajuster soldes" onClick={() => handleViewBalances(emp.id)}>
                          ⚖️ Soldes
                        </button>
                        <button
                          className="btn btn-ghost btn-sm btn-icon"
                          onClick={() => handleToggleStatus(emp.id, emp.statut)}
                          title={emp.statut === 'ACTIF' ? 'Désactiver' : 'Activer'}
                        >
                          {emp.statut === 'ACTIF' ? <ToggleRight size={18} className="text-success" /> : <ToggleLeft size={18} className="text-danger" />}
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

      {/* Modal Ajout */}
      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Nouvel Employé</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddEmployee}>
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
                    <label className="form-label">Matricule</label>
                    <input type="text" className="form-control" value={form.matricule} onChange={e => setForm({ ...form, matricule: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Poste</label>
                    <input type="text" className="form-control" value={form.poste} onChange={e => setForm({ ...form, poste: e.target.value })} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Département</label>
                    <input type="text" className="form-control" value={form.departement} onChange={e => setForm({ ...form, departement: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date d'entrée</label>
                    <input type="date" className="form-control" value={form.dateEntree} onChange={e => setForm({ ...form, dateEntree: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Manager référent</label>
                  <select className="form-control" value={form.managerId} onChange={e => setForm({ ...form, managerId: e.target.value })}>
                    <option value="">Aucun manager</option>
                    {managers.map(m => (
                      <option key={m.id} value={m.id}>{m.prenom} {m.nom} ({m.departement})</option>
                    ))}
                  </select>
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

      {/* Modal Ajustement Soldes */}
      {showBalanceModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">Ajuster les soldes</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowBalanceModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {selectedSoldes.map(s => (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12, background: 'rgba(255,255,255,0.02)', borderRadius: 8, border: '1px solid var(--border)' }}>
                    <div>
                      <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.typeCongeLibelle}</p>
                      <p className="text-muted" style={{ fontSize: 11 }}>Année {s.annee} — Initial: {s.soldeInitial}j</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        step="0.5"
                        defaultValue={s.soldeRestant}
                        onBlur={e => handleAdjustBalance(s.typeCongeId, parseFloat(e.target.value))}
                        className="form-control"
                        style={{ width: '80px', textAlign: 'center' }}
                      />
                      <span>jours</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GestionEmployes;
