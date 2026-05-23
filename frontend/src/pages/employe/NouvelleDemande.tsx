import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeAPI, publicAPI } from '../../api';
import { TypeConge, SoldeConge } from '../../types';
import { Loader } from '../../components/Utils';
import toast from 'react-hot-toast';

const NouvelleDemande = () => {
  const navigate = useNavigate();
  const [types, setTypes] = useState<TypeConge[]>([]);
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    typeCongeId: '',
    dateDebut: '',
    dateFin: '',
    commentaire: ''
  });

  useEffect(() => {
    Promise.all([
      publicAPI.getTypesConge(),
      employeAPI.getMesSoldes()
    ])
      .then(([tRes, sRes]) => {
        setTypes(tRes.data);
        setSoldes(sRes.data);
        if (tRes.data.length > 0) {
          setForm(prev => ({ ...prev, typeCongeId: tRes.data[0].id }));
        }
      })
      .catch(() => toast.error('Erreur lors du chargement des données'))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.typeCongeId || !form.dateDebut || !form.dateFin) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setSubmitting(true);
    try {
      await employeAPI.soumettreDemande(form);
      toast.success('Demande de congé soumise avec succès');
      navigate('/employe/demandes');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;

  const selectedSolde = soldes.find(s => s.typeCongeId === form.typeCongeId);

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📅 Nouvelle demande de congé</h1>
          <p>Remplissez le formulaire ci-dessous pour soumettre une absence</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Type de congé</label>
              <select
                className="form-control"
                value={form.typeCongeId}
                onChange={e => setForm({ ...form, typeCongeId: e.target.value })}
              >
                {types.map(t => (
                  <option key={t.id} value={t.id}>{t.libelle}</option>
                ))}
              </select>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Date de début</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.dateDebut}
                  onChange={e => setForm({ ...form, dateDebut: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Date de fin (incluse)</label>
                <input
                  type="date"
                  className="form-control"
                  value={form.dateFin}
                  onChange={e => setForm({ ...form, dateFin: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Commentaire / Justification</label>
              <textarea
                className="form-control"
                rows={4}
                placeholder="Raison de l'absence..."
                value={form.commentaire}
                onChange={e => setForm({ ...form, commentaire: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => navigate('/employe/demandes')}
                disabled={submitting}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Envoi en cours...' : 'Soumettre la demande'}
              </button>
            </div>
          </form>
        </div>

        <div className="card" style={{ height: 'fit-content' }}>
          <h2 className="card-title" style={{ marginBottom: '16px' }}>💡 Solde disponible</h2>
          {selectedSolde ? (
            <div>
              <p style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary-light)' }}>
                {selectedSolde.soldeRestant} jours
              </p>
              <p className="text-muted" style={{ fontSize: '13px', marginTop: '4px' }}>
                restants sur {selectedSolde.soldeInitial} initiaux.
              </p>
              <div style={{ marginTop: '20px', fontSize: '13px' }}>
                <div className="flex justify-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  <span>Déjà consommé :</span>
                  <span style={{ fontWeight: 600 }}>{selectedSolde.soldeConsomme} j</span>
                </div>
                <div className="flex justify-between" style={{ padding: '8px 0' }}>
                  <span>Année de référence :</span>
                  <span style={{ fontWeight: 600 }}>{selectedSolde.annee}</span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-muted">Sélectionnez un type de congé pour afficher les détails du solde.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default NouvelleDemande;
