import React, { useEffect, useState } from 'react';
import { employeAPI } from '../../api';
import { SoldeConge } from '../../types';
import { Loader, EmptyState } from '../../components/Utils';
import toast from 'react-hot-toast';

const MesSoldes = () => {
  const [soldes, setSoldes] = useState<SoldeConge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeAPI.getMesSoldes()
      .then(res => setSoldes(res.data))
      .catch(() => toast.error('Impossible de charger vos soldes'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📊 Mes soldes de congé</h1>
          <p>Détail complet de vos droits à l'absence pour l'année en cours</p>
        </div>
      </div>

      <div className="card">
        {soldes.length === 0 ? (
          <EmptyState icon="📊" title="Aucun solde disponible" />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Type de congé</th>
                  <th>Année</th>
                  <th style={{ textAlign: 'right' }}>Solde initial</th>
                  <th style={{ textAlign: 'right' }}>Consommé</th>
                  <th style={{ textAlign: 'right' }}>Solde restant</th>
                </tr>
              </thead>
              <tbody>
                {soldes.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span style={{
                          display: 'inline-block',
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: s.typeCongeColor || 'var(--primary)'
                        }} />
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {s.typeCongeLibelle}
                        </span>
                      </div>
                    </td>
                    <td>{s.annee}</td>
                    <td style={{ textAlign: 'right', fontWeight: 500 }}>{s.soldeInitial} jours</td>
                    <td style={{ textAlign: 'right', color: 'var(--danger)', fontWeight: 500 }}>-{s.soldeConsomme} jours</td>
                    <td style={{ textAlign: 'right', color: 'var(--success)', fontWeight: 700, fontSize: '15px' }}>
                      {s.soldeRestant} jours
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

export default MesSoldes;
