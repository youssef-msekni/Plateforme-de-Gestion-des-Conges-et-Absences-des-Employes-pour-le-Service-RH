import React from 'react';
import { DemandeConge, StatutDemande } from '../types';

/** Retourne la classe CSS badge selon le statut */
export const getStatutBadgeClass = (statut: StatutDemande): string => {
  switch (statut) {
    case 'EN_ATTENTE_MANAGER': return 'badge badge-dark-warning';
    case 'EN_ATTENTE_RH':      return 'badge badge-dark-info';
    case 'APPROUVE':           return 'badge badge-dark-success';
    case 'REFUSE':             return 'badge badge-dark-danger';
    case 'ANNULE':             return 'badge badge-dark-gray';
    default:                   return 'badge badge-dark-gray';
  }
};

/** Retourne le libellé français du statut */
export const getStatutLabel = (statut: StatutDemande): string => {
  switch (statut) {
    case 'EN_ATTENTE_MANAGER': return '⏳ Attente Manager';
    case 'EN_ATTENTE_RH':      return '🔵 Attente RH';
    case 'APPROUVE':           return '✅ Approuvé';
    case 'REFUSE':             return '❌ Refusé';
    case 'ANNULE':             return '🚫 Annulé';
    default:                   return statut;
  }
};

/** Badge statut prêt à l'emploi */
export const StatutBadge = ({ statut }: { statut: StatutDemande }) => (
  <span className={getStatutBadgeClass(statut)}>{getStatutLabel(statut)}</span>
);

/** Formate une date ISO en DD/MM/YYYY */
export const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

/** Formate un datetime en DD/MM/YYYY HH:MM */
export const formatDateTime = (dateStr?: string): string => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

/** Spinner de chargement centré */
export const Loader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
    <div className="spinner" />
  </div>
);

/** État vide avec icône */
export const EmptyState = ({ icon = '📂', title = 'Aucun résultat', desc = '' }: {
  icon?: string; title?: string; desc?: string;
}) => (
  <div className="empty-state">
    <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.4 }}>{icon}</div>
    <h3>{title}</h3>
    {desc && <p>{desc}</p>}
  </div>
);
