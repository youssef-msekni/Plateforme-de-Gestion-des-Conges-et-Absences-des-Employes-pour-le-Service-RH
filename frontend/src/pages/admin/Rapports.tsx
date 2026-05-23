import React, { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import { DemandeConge } from '../../types';
import { Loader, EmptyState, formatDate } from '../../components/Utils';
import { FileText, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const Rapports = () => {
  const [demandes, setDemandes] = useState<DemandeConge[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getToutesDemandes()
      .then(res => setDemandes(res.data.filter((d: DemandeConge) => d.statut === 'APPROUVE')))
      .catch(() => toast.error('Impossible de charger les rapports'))
      .finally(() => setLoading(false));
  }, []);

  const downloadPDF = (demandeId: string) => {
    // Dans le backend, l'endpoint pour exporter est GET /api/admin/demandes/{id}/export-pdf
    // Ouvrir dans un nouvel onglet ou lancer le téléchargement
    const user = localStorage.getItem('user');
    if (user) {
      const { token } = JSON.parse(user);
      fetch(`/api/admin/demandes/${demandeId}/export-pdf`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      .then(response => {
        if (!response.ok) throw new Error('Erreur de téléchargement');
        return response.blob();
      })
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attestation_conge_${demandeId}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch(() => toast.error('Erreur lors du téléchargement du PDF'));
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>📊 Rapports & Attestations</h1>
          <p>Exportez les attestations de congés approuvées au format PDF officiel</p>
        </div>
      </div>

      <div className="card">
        {demandes.length === 0 ? (
          <EmptyState icon="📂" title="Aucun rapport disponible" desc="Seules les demandes validées par la RH disposent d'un PDF exportable." />
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employé</th>
                  <th>Type de congé</th>
                  <th>Période d'absence</th>
                  <th>Durée effective</th>
                  <th>Attestation PDF</th>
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
                    <td>Du {formatDate(d.dateDebut)} au {formatDate(d.dateFin)}</td>
                    <td><span className="badge badge-dark-success">{d.dureeJours} jours</span></td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => downloadPDF(d.id)}>
                        <Download size={14} style={{ marginRight: 6 }}/> Télécharger le PDF
                      </button>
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

export default Rapports;
