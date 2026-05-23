import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { notifAPI } from './api';

import LoginPage          from './pages/LoginPage';
import PrivateRoute       from './components/PrivateRoute';
import Sidebar            from './components/Sidebar';

// Employé pages
import EmployeDashboard   from './pages/employe/EmployeDashboard';
import MesDemandes        from './pages/employe/MesDemandes';
import NouvelleDemande    from './pages/employe/NouvelleDemande';
import MesSoldes          from './pages/employe/MesSoldes';

// Manager pages
import ManagerDashboard   from './pages/manager/ManagerDashboard';
import DemandesAttente    from './pages/manager/DemandesAttente';
import ToutesDemandes     from './pages/manager/ToutesDemandes';
import MonEquipe          from './pages/manager/MonEquipe';
import CalendrierEquipe   from './pages/manager/CalendrierEquipe';

// Admin pages
import AdminDashboard     from './pages/admin/AdminDashboard';
import GestionDemandes    from './pages/admin/GestionDemandes';
import GestionEmployes    from './pages/admin/GestionEmployes';
import GestionManagers    from './pages/admin/GestionManagers';
import TypesConge         from './pages/admin/TypesConge';
import JoursFeries        from './pages/admin/JoursFeries';
import Rapports           from './pages/admin/Rapports';
import CreerUtilisateur   from './pages/admin/CreerUtilisateur';
import CalendrierGlobal   from './pages/admin/CalendrierGlobal';
import Notifications      from './pages/Notifications';

/** Layout avec sidebar pour les pages authentifiées */
const AppLayout = () => {
  const { user } = useAuth();
  const [notifCount, setNotifCount] = React.useState(0);

  React.useEffect(() => {
    if (!user) return;
    const fetch = () => notifAPI.getCount().then(r => setNotifCount(r.data.nonLues || 0)).catch(() => {});
    fetch();
    const interval = setInterval(fetch, 30000); // Actualise toutes les 30s
    return () => clearInterval(interval);
  }, [user]);

  return (
    <div className="app-layout">
      <Sidebar notifCount={notifCount} />
      <div className="main-content">
        <Routes>
          {/* Employé */}
          <Route path="/employe/dashboard"    element={<PrivateRoute allowedRoles={['EMPLOYE','MANAGER','ADMIN_RH']}><EmployeDashboard /></PrivateRoute>} />
          <Route path="/employe/demandes"     element={<PrivateRoute allowedRoles={['EMPLOYE','MANAGER','ADMIN_RH']}><MesDemandes /></PrivateRoute>} />
          <Route path="/employe/nouvelle"     element={<PrivateRoute allowedRoles={['EMPLOYE','MANAGER','ADMIN_RH']}><NouvelleDemande /></PrivateRoute>} />
          <Route path="/employe/soldes"       element={<PrivateRoute allowedRoles={['EMPLOYE','MANAGER','ADMIN_RH']}><MesSoldes /></PrivateRoute>} />
          {/* Manager */}
          <Route path="/manager/dashboard"        element={<PrivateRoute allowedRoles={['MANAGER','ADMIN_RH']}><ManagerDashboard /></PrivateRoute>} />
          <Route path="/manager/demandes-attente" element={<PrivateRoute allowedRoles={['MANAGER','ADMIN_RH']}><DemandesAttente /></PrivateRoute>} />
          <Route path="/manager/toutes-demandes"  element={<PrivateRoute allowedRoles={['MANAGER','ADMIN_RH']}><ToutesDemandes /></PrivateRoute>} />
          <Route path="/manager/equipe"           element={<PrivateRoute allowedRoles={['MANAGER','ADMIN_RH']}><MonEquipe /></PrivateRoute>} />
          <Route path="/manager/calendrier"       element={<PrivateRoute allowedRoles={['MANAGER','ADMIN_RH']}><CalendrierEquipe /></PrivateRoute>} />
          {/* Admin */}
          <Route path="/admin/dashboard"      element={<PrivateRoute allowedRoles={['ADMIN_RH']}><AdminDashboard /></PrivateRoute>} />
          <Route path="/admin/demandes"       element={<PrivateRoute allowedRoles={['ADMIN_RH']}><GestionDemandes /></PrivateRoute>} />
          <Route path="/admin/employes"       element={<PrivateRoute allowedRoles={['ADMIN_RH']}><GestionEmployes /></PrivateRoute>} />
          <Route path="/admin/managers"       element={<PrivateRoute allowedRoles={['ADMIN_RH']}><GestionManagers /></PrivateRoute>} />
          <Route path="/admin/types-conge"    element={<PrivateRoute allowedRoles={['ADMIN_RH']}><TypesConge /></PrivateRoute>} />
          <Route path="/admin/jours-feries"   element={<PrivateRoute allowedRoles={['ADMIN_RH']}><JoursFeries /></PrivateRoute>} />
          <Route path="/admin/rapports"       element={<PrivateRoute allowedRoles={['ADMIN_RH']}><Rapports /></PrivateRoute>} />
          <Route path="/admin/creer-utilisateur" element={<PrivateRoute allowedRoles={['ADMIN_RH']}><CreerUtilisateur /></PrivateRoute>} />
          <Route path="/admin/calendrier"     element={<PrivateRoute allowedRoles={['ADMIN_RH']}><CalendrierGlobal /></PrivateRoute>} />
          {/* Commun */}
          <Route path="*/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    </div>
  );
};

/** Routeur racine */
const AppRouter = () => {
  const { user } = useAuth();

  const defaultRoute = () => {
    if (!user) return '/login';
    if (user.role === 'ADMIN_RH') return '/admin/dashboard';
    if (user.role === 'MANAGER')  return '/manager/dashboard';
    return '/employe/dashboard';
  };

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/"      element={<Navigate to={defaultRoute()} replace />} />
      <Route path="/*"     element={<AppLayout />} />
    </Routes>
  );
};

const App = () => (
  <AuthProvider>
    <AppRouter />
  </AuthProvider>
);

export default App;
