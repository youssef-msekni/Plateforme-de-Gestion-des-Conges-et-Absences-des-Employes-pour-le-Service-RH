// ============================================================
// Types TypeScript partagés — Plateforme RH Congés
// ============================================================

export type Role = 'EMPLOYE' | 'MANAGER' | 'ADMIN_RH';
export type StatutUtilisateur = 'ACTIF' | 'INACTIF';
export type StatutDemande = 'EN_ATTENTE_MANAGER' | 'EN_ATTENTE_RH' | 'APPROUVE' | 'REFUSE' | 'ANNULE';

export interface AuthUser {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  statut: StatutUtilisateur;
  token: string;
}

export interface Utilisateur {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  statut: StatutUtilisateur;
  matricule?: string;
  poste?: string;
  departement?: string;
  dateEntree?: string;
  managerId?: string;
  managerNom?: string;
  niveauHierarchique?: number;
  codeAdmin?: string;
  departementsGeres?: string[];
  createdAt?: string;
}

export interface TypeConge {
  id: string;
  libelle: string;
  couleur: string;
  genre: string;
  nombreJours: number;
  actif: boolean;
  justificatifRequis: boolean;
  delaiPrevenance: number;
}

export interface DemandeConge {
  id: string;
  employeId: string;
  employeNom: string;
  employePrenom: string;
  employeMatricule?: string;
  employeDepartement?: string;
  typeCongeId: string;
  typeCongeLibelle: string;
  typeCongeColor: string;
  dateDebut: string;
  dateFin: string;
  dureeJours: number;
  statut: StatutDemande;
  motifRefus?: string;
  commentaire?: string;
  managerNom?: string;
  pdfGenere: boolean;
  createdAt: string;
  updatedAt: string;
  dateTraitement?: string;
}

export interface SoldeConge {
  id: string;
  typeCongeId: string;
  typeCongeLibelle: string;
  typeCongeColor: string;
  soldeInitial: number;
  soldeConsomme: number;
  soldeRestant: number;
  annee: number;
}

export interface Notification {
  id: string;
  type: string;
  message: string;
  lu: boolean;
  demandeId?: string;
  createdAt: string;
}

export interface Stats {
  totalDemandes: number;
  enAttente: number;
  approuvees: number;
  refusees: number;
  totalEmployes: number;
}
