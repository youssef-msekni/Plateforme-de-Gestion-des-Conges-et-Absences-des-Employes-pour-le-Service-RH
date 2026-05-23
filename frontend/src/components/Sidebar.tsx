import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, FileText, CalendarDays, Users,
  Settings, LogOut, Bell, ClipboardList, UserPlus,
  BarChart2, CalendarOff, ShieldPlus
} from 'lucide-react';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

const Sidebar = ({ notifCount = 0 }: { notifCount?: number }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : '?';
  const roleName = user?.role === 'ADMIN_RH' ? 'Administrateur RH'
                 : user?.role === 'MANAGER'  ? 'Manager'
                 : 'Employé';

  const employeNav: NavItem[] = [
    { to: '/employe/dashboard', icon: <LayoutDashboard size={18}/>, label: 'Tableau de bord' },
    { to: '/employe/demandes',  icon: <FileText size={18}/>,        label: 'Mes demandes' },
    { to: '/employe/nouvelle',  icon: <CalendarDays size={18}/>,    label: 'Nouvelle demande' },
    { to: '/employe/soldes',    icon: <BarChart2 size={18}/>,       label: 'Mes soldes' },
  ];

  const managerNav: NavItem[] = [
    { to: '/manager/dashboard',         icon: <LayoutDashboard size={18}/>, label: 'Tableau de bord' },
    { to: '/manager/demandes-attente',  icon: <ClipboardList size={18}/>,  label: 'En attente', badge: notifCount },
    { to: '/manager/toutes-demandes',   icon: <FileText size={18}/>,       label: 'Toutes les demandes' },
    { to: '/manager/equipe',            icon: <Users size={18}/>,           label: 'Mon équipe' },
    { to: '/manager/calendrier',        icon: <CalendarDays size={18}/>,   label: 'Calendrier' },
  ];

  const adminNav: NavItem[] = [
    { to: '/admin/dashboard',    icon: <LayoutDashboard size={18}/>, label: 'Tableau de bord' },
    { to: '/admin/demandes',     icon: <FileText size={18}/>,        label: 'Demandes', badge: notifCount },
    { to: '/admin/employes',     icon: <Users size={18}/>,           label: 'Employés' },
    { to: '/admin/managers',     icon: <UserPlus size={18}/>,        label: 'Managers' },
    { to: '/admin/calendrier',   icon: <CalendarDays size={18}/>,   label: 'Calendrier global' },
    { to: '/admin/types-conge',  icon: <Settings size={18}/>,        label: 'Types de congé' },
    { to: '/admin/jours-feries', icon: <CalendarOff size={18}/>,     label: 'Jours fériés' },
    { to: '/admin/rapports',     icon: <BarChart2 size={18}/>,       label: 'Rapports' },
  ];

  const navItems = user?.role === 'ADMIN_RH' ? adminNav
                 : user?.role === 'MANAGER'  ? managerNav
                 : employeNav;

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🏖️</div>
        <div className="logo-text">
          <h2>RH Congés</h2>
          <span>Gestion des absences</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        <p className="nav-section-title">Navigation</p>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span style={{ flex: 1 }}>{item.label}</span>
            {item.badge && item.badge > 0 ? (
              <span className="nav-badge">{item.badge}</span>
            ) : null}
          </NavLink>
        ))}

        <p className="nav-section-title" style={{ marginTop: 16 }}>Compte</p>
        <NavLink
          to={`/${user?.role?.toLowerCase().replace('_', '')}/notifications`}
          className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
        >
          <Bell size={18} />
          <span style={{ flex: 1 }}>Notifications</span>
          {notifCount > 0 && <span className="nav-badge">{notifCount}</span>}
        </NavLink>

        {/* Bouton spécial Créer un compte — Admin RH uniquement */}
        {user?.role === 'ADMIN_RH' && (
          <>
            <p className="nav-section-title" style={{ marginTop: 16 }}>Administration</p>
            <NavLink
              to="/admin/creer-utilisateur"
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={({ isActive }) => ({
                background: isActive
                  ? 'linear-gradient(135deg, var(--primary), var(--primary-dark))'
                  : 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(14,165,233,0.1))',
                borderColor: 'rgba(99,102,241,0.4)',
                color: 'var(--primary-light)',
                fontWeight: 700,
                boxShadow: '0 2px 12px rgba(99,102,241,0.2)',
              })}
            >
              <ShieldPlus size={18} />
              <span style={{ flex: 1 }}>Créer un compte</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Footer utilisateur */}
      <div className="sidebar-footer">
        <div className="user-card" onClick={handleLogout} title="Se déconnecter">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <p>{user?.prenom} {user?.nom}</p>
            <span>{roleName}</span>
          </div>
          <LogOut size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
