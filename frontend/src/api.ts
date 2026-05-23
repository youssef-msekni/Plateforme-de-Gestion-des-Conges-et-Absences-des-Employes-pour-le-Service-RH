// ============================================================
// API Client — Axios avec intercepteur JWT
// ============================================================
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Injecte automatiquement le token JWT dans chaque requête
api.interceptors.request.use((config) => {
  const user = localStorage.getItem('user');
  if (user) {
    const { token } = JSON.parse(user);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirige vers login si le token est expiré (401)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// --- Auth ---
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
};

// --- Employé ---
export const employeAPI = {
  getMesDemandes:    ()          => api.get('/employe/mes-demandes'),
  soumettreDemande:  (data: any) => api.post('/employe/demandes', data),
  annulerDemande:    (id: string)=> api.put(`/employe/demandes/${id}/annuler`),
  getMesSoldes:      ()          => api.get('/employe/mes-soldes'),
  getProfil:         ()          => api.get('/employe/profil'),
};

// --- Manager ---
export const managerAPI = {
  getDemandesEnAttente: ()           => api.get('/manager/demandes-en-attente'),
  getToutesDemandes:    ()           => api.get('/manager/toutes-demandes'),
  getMonEquipe:         ()           => api.get('/manager/mon-equipe'),
  approuver:            (id: string) => api.put(`/manager/demandes/${id}/approuver`),
  refuser: (id: string, motifRefus: string) =>
    api.put(`/manager/demandes/${id}/refuser`, { motifRefus }),
};

// --- Admin RH ---
export const adminAPI = {
  // Utilisateurs
  getEmployes:    () => api.get('/admin/employes'),
  getManagers:    () => api.get('/admin/managers'),
  creerEmploye:   (data: any) => api.post('/admin/employes', data),
  creerManager:   (data: any) => api.post('/admin/managers', data),
  creerUtilisateur: (data: any) => api.post('/admin/utilisateurs', data),
  desactiver:     (id: string) => api.put(`/admin/utilisateurs/${id}/desactiver`),
  activer:        (id: string) => api.put(`/admin/utilisateurs/${id}/activer`),
  // Demandes
  getToutesDemandes:    () => api.get('/admin/demandes'),
  getDemandesAttenteRH: () => api.get('/admin/demandes/en-attente-rh'),
  approuver:   (id: string) => api.put(`/admin/demandes/${id}/approuver`),
  refuser: (id: string, motifRefus: string) =>
    api.put(`/admin/demandes/${id}/refuser`, { motifRefus }),
  // Soldes
  getSoldesEmploye: (id: string) => api.get(`/admin/employes/${id}/soldes`),
  ajusterSolde: (employeId: string, typeId: string, nouveauSolde: number) =>
    api.put(`/admin/employes/${employeId}/soldes/${typeId}`, { nouveauSolde }),
  // Types congé
  getTypesConge:  () => api.get('/admin/types-conge'),
  creerTypeConge: (data: any) => api.post('/admin/types-conge', data),
  majTypeConge:   (id: string, data: any) => api.put(`/admin/types-conge/${id}`, data),
  // Jours fériés
  getJoursFeries:       (annee: number) => api.get(`/admin/jours-feries/${annee}`),
  ajouterJourFerie:     (data: any)     => api.post('/admin/jours-feries', data),
  supprimerJourFerie:   (id: string)    => api.delete(`/admin/jours-feries/${id}`),
  // Stats
  getStatistiques: () => api.get('/admin/statistiques'),
};

// --- Notifications ---
export const notifAPI = {
  getAll:       () => api.get('/notifications'),
  getCount:     () => api.get('/notifications/count'),
  marquerLue:   (id: string) => api.put(`/notifications/${id}/lire`),
  marquerTout:  () => api.put('/notifications/lire-tout'),
};

// --- Public ---
export const publicAPI = {
  getTypesConge: () => api.get('/public/types-conge'),
};
