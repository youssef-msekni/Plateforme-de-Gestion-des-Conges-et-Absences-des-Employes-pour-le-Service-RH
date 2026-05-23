import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

/**
 * Page de connexion — Page d'entrée de l'application.
 * Gère l'authentification et redirige selon le rôle.
 */
const LoginPage = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors]   = useState<Record<string, string>>({});

  // Si déjà connecté, redirige
  React.useEffect(() => {
    if (user) {
      if (user.role === 'ADMIN_RH') navigate('/admin/dashboard');
      else if (user.role === 'MANAGER') navigate('/manager/dashboard');
      else navigate('/employe/dashboard');
    }
  }, [user]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email) e.email = 'Email obligatoire';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Email invalide';
    if (!form.password) e.password = 'Mot de passe obligatoire';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authAPI.login(form.email, form.password);
      const userData = { ...res.data, token: res.data.token };
      login(userData);
      toast.success(`Bienvenue ${res.data.prenom} !`);
      if (res.data.role === 'ADMIN_RH') navigate('/admin/dashboard');
      else if (res.data.role === 'MANAGER') navigate('/manager/dashboard');
      else navigate('/employe/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Email ou mot de passe incorrect';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role: string) => {
    if (role === 'admin')    setForm({ email: 'admin@rh.fr',   password: 'Admin@123' });
    if (role === 'manager')  setForm({ email: 'manager@rh.fr', password: 'Manager@123' });
    if (role === 'employe')  setForm({ email: 'alice@rh.fr',   password: 'Employe@123' });
  };

  return (
    <div className="login-page">
      <div className="login-bg" />

      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">🏖️</div>
          <h1>RH Congés</h1>
          <p>Plateforme de gestion des absences</p>
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">Adresse email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="nom@entreprise.fr"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
            {errors.email && <p className="form-error">{errors.email}</p>}
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPwd ? 'text' : 'password'}
                className="form-control"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                style={{ paddingRight: 44 }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 0 }}
              >
                {showPwd ? <EyeOff size={16}/> : <Eye size={16}/>}
              </button>
            </div>
            {errors.password && <p className="form-error">{errors.password}</p>}
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }}/> : null}
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        {/* Comptes démo */}
        <div style={{ marginTop: 28, padding: '16px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid var(--border)' }}>
          <p style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, textAlign: 'center' }}>
            Comptes de démonstration
          </p>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { role: 'admin',   label: '👑 Admin RH',  color: 'rgba(99,102,241,0.2)',  border: 'rgba(99,102,241,0.4)' },
              { role: 'manager', label: '🧑‍💼 Manager', color: 'rgba(14,165,233,0.2)', border: 'rgba(14,165,233,0.4)' },
              { role: 'employe', label: '👤 Employé',   color: 'rgba(16,185,129,0.2)', border: 'rgba(16,185,129,0.4)' },
            ].map(d => (
              <button
                key={d.role}
                type="button"
                onClick={() => fillDemo(d.role)}
                style={{ flex: 1, padding: '8px 4px', background: d.color, border: `1px solid ${d.border}`, borderRadius: 8, color: 'var(--text-primary)', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
