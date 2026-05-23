import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminAPI } from '../../api';
import { Utilisateur } from '../../types';
import { Loader } from '../../components/Utils';
import { UserPlus, ShieldCheck, User, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

type Role = 'EMPLOYE' | 'MANAGER' | 'ADMIN_RH';

interface FormData {
  role: Role;
  // Communs
  nom: string;
  prenom: string;
  email: string;
  password: string;
  confirmPassword: string;
  // Employé
  matricule: string;
  poste: string;
  departement: string;
  dateEntree: string;
  managerId: string;
  // Manager
  niveauHierarchique: number;
  // Admin RH
  codeAdmin: string;
}

const INITIAL_FORM: FormData = {
  role: 'EMPLOYE',
  nom: '', prenom: '', email: '', password: '', confirmPassword: '',
  matricule: '', poste: '', departement: '', dateEntree: '', managerId: '',
  niveauHierarchique: 1,
  codeAdmin: '',
};

const ROLE_CONFIG = {
  EMPLOYE:  { label: 'Employé',        icon: <User size={20}/>,        color: 'rgba(16,185,129,0.15)',  border: 'rgba(16,185,129,0.4)',  text: 'var(--success)' },
  MANAGER:  { label: 'Manager',         icon: <Briefcase size={20}/>,   color: 'rgba(14,165,233,0.15)', border: 'rgba(14,165,233,0.4)', text: 'var(--info)' },
  ADMIN_RH: { label: 'Administrateur RH', icon: <ShieldCheck size={20}/>, color: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.4)', text: 'var(--primary-light)' },
};

/**
 * Page de création universelle d'un compte utilisateur.
 * L'Admin RH peut créer un Employé, Manager ou Admin RH
 * depuis un seul formulaire adaptatif selon le rôle sélectionné.
 */
const CreerUtilisateur = () => {
  const navigate = useNavigate();
  const [form, setForm]         = useState<FormData>(INITIAL_FORM);
  const [managers, setManagers] = useState<Utilisateur[]>([]);
  const [loading, setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Charge la liste des managers pour le sélecteur (cas rôle Employé)
  useEffect(() => {
    adminAPI.getManagers().then(r => setManagers(r.data)).catch(() => {});
  }, []);

  const set = (field: keyof FormData, value: any) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const validate = (): string | null => {
    if (!form.nom.trim())    return 'Le nom est obligatoire';
    if (!form.prenom.trim()) return 'Le prénom est obligatoire';
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) return 'Email invalide';
    if (form.password.length < 6)  return 'Mot de passe : minimum 6 caractères';
    if (form.password !== form.confirmPassword) return 'Les mots de passe ne correspondent pas';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const error = validate();
    if (error) { toast.error(error); return; }

    setLoading(true);
    try {
      const payload: any = {
        role:     form.role,
        nom:      form.nom.trim(),
        prenom:   form.prenom.trim(),
        email:    form.email.trim().toLowerCase(),
        password: form.password,
      };

      // Champs conditionnels selon rôle
      if (form.role === 'EMPLOYE') {
        payload.matricule   = form.matricule || undefined;
        payload.poste       = form.poste     || undefined;
        payload.departement = form.departement || undefined;
        payload.dateEntree  = form.dateEntree  || undefined;
        payload.managerId   = form.managerId   || undefined;
      }
      if (form.role === 'MANAGER') {
        payload.departement         = form.departement || undefined;
        payload.niveauHierarchique  = form.niveauHierarchique;
      }
      if (form.role === 'ADMIN_RH') {
        payload.codeAdmin = form.codeAdmin || undefined;
      }

      await adminAPI.creerUtilisateur(payload);
      toast.success(`Compte ${ROLE_CONFIG[form.role].label} créé avec succès !`);
      navigate('/admin/employes');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la création du compte');
    } finally {
      setLoading(false);
    }
  };

  const roleConf = ROLE_CONFIG[form.role];

  return (
    <div>
      {/* Header */}
      <div className="topbar">
        <div className="page-title">
          <h1>➕ Créer un compte utilisateur</h1>
          <p>Ajoutez un Employé, Manager ou Administrateur RH à la plateforme</p>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-ghost" onClick={() => navigate('/admin/employes')}>
            Annuler
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24 }}>

        {/* Formulaire principal */}
        <div className="card">
          <form onSubmit={handleSubmit} noValidate>

            {/* Sélection du rôle */}
            <div className="form-group">
              <label className="form-label">Rôle du compte</label>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                {(Object.keys(ROLE_CONFIG) as Role[]).map(r => {
                  const conf = ROLE_CONFIG[r];
                  const isSelected = form.role === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      id={`role-${r}`}
                      onClick={() => set('role', r)}
                      style={{
                        flex: 1,
                        minWidth: 120,
                        padding: '14px 16px',
                        borderRadius: 12,
                        border: `2px solid ${isSelected ? conf.border : 'var(--border)'}`,
                        background: isSelected ? conf.color : 'rgba(255,255,255,0.02)',
                        color: isSelected ? conf.text : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontWeight: isSelected ? 700 : 500,
                        fontSize: 13,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 8,
                        transition: 'all 0.2s ease',
                        boxShadow: isSelected ? `0 0 20px ${conf.color}` : 'none',
                      }}
                    >
                      {conf.icon}
                      {conf.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />

            {/* Champs communs */}
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>
              Informations générales
            </p>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Prénom *</label>
                <input
                  id="prenom"
                  type="text"
                  className="form-control"
                  placeholder="Jean"
                  value={form.prenom}
                  onChange={e => set('prenom', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Nom *</label>
                <input
                  id="nom"
                  type="text"
                  className="form-control"
                  placeholder="Dupont"
                  value={form.nom}
                  onChange={e => set('nom', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Adresse email *</label>
              <input
                id="email"
                type="email"
                className="form-control"
                placeholder="jean.dupont@entreprise.fr"
                value={form.email}
                onChange={e => set('email', e.target.value)}
              />
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Mot de passe *</label>
                <input
                  id="password"
                  type="password"
                  className="form-control"
                  placeholder="Min. 6 caractères"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Confirmer le mot de passe *</label>
                <input
                  id="confirmPassword"
                  type="password"
                  className="form-control"
                  placeholder="Répétez le mot de passe"
                  value={form.confirmPassword}
                  onChange={e => set('confirmPassword', e.target.value)}
                  style={{
                    borderColor: submitted && form.password !== form.confirmPassword
                      ? 'var(--danger)' : undefined,
                  }}
                />
                {submitted && form.password !== form.confirmPassword && (
                  <p className="form-error">Les mots de passe ne correspondent pas</p>
                )}
              </div>
            </div>

            {/* ======= Champs Employé ======= */}
            {form.role === 'EMPLOYE' && (
              <>
                <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--success)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>
                  Informations Employé
                </p>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Matricule</label>
                    <input type="text" className="form-control" placeholder="EMP-001" value={form.matricule} onChange={e => set('matricule', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Poste / Intitulé</label>
                    <input type="text" className="form-control" placeholder="Développeur Senior" value={form.poste} onChange={e => set('poste', e.target.value)} />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Département</label>
                    <input type="text" className="form-control" placeholder="Informatique" value={form.departement} onChange={e => set('departement', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date d'entrée</label>
                    <input type="date" className="form-control" value={form.dateEntree} onChange={e => set('dateEntree', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Manager référent</label>
                  <select className="form-control" value={form.managerId} onChange={e => set('managerId', e.target.value)}>
                    <option value="">Aucun manager assigné</option>
                    {managers.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.prenom} {m.nom} — {m.departement || 'Département non défini'}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {/* ======= Champs Manager ======= */}
            {form.role === 'MANAGER' && (
              <>
                <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--info)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>
                  Informations Manager
                </p>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Département géré</label>
                    <input type="text" className="form-control" placeholder="Informatique, RH..." value={form.departement} onChange={e => set('departement', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Niveau hiérarchique</label>
                    <input type="number" min={1} max={5} className="form-control" value={form.niveauHierarchique} onChange={e => set('niveauHierarchique', parseInt(e.target.value))} />
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>1 = Direction, 5 = Chef d'équipe</p>
                  </div>
                </div>
              </>
            )}

            {/* ======= Champs Admin RH ======= */}
            {form.role === 'ADMIN_RH' && (
              <>
                <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '20px 0' }} />
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary-light)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 14 }}>
                  Informations Administrateur RH
                </p>
                <div className="form-group">
                  <label className="form-label">Code Administrateur (optionnel)</label>
                  <input type="text" className="form-control" placeholder="ADMIN-001" value={form.codeAdmin} onChange={e => set('codeAdmin', e.target.value)} />
                  <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                    ⚠️ Ce compte disposera de tous les droits d'administration sur la plateforme.
                  </p>
                </div>
              </>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/admin/employes')}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading} id="btn-creer-compte">
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}/>
                    Création en cours...
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <UserPlus size={18}/> Créer le compte {roleConf.label}
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Panneau résumé à droite */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Carte rôle sélectionné */}
          <div className="card" style={{
            border: `1px solid ${roleConf.border}`,
            background: roleConf.color,
            textAlign: 'center',
          }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>
              {roleConf.icon}
            </div>
            <h3 style={{ color: roleConf.text, fontWeight: 700, fontSize: 16 }}>
              {roleConf.label}
            </h3>
          </div>

          {/* Description des droits */}
          <div className="card">
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
              🔑 Droits du compte
            </h3>
            {form.role === 'EMPLOYE' && (
              <ul style={{ listStyle: 'none', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 2 }}>
                <li>✅ Soumettre des demandes de congé</li>
                <li>✅ Consulter ses soldes</li>
                <li>✅ Annuler ses demandes en attente</li>
                <li>✅ Recevoir des notifications</li>
                <li>❌ Aucun droit d'administration</li>
              </ul>
            )}
            {form.role === 'MANAGER' && (
              <ul style={{ listStyle: 'none', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 2 }}>
                <li>✅ Approuver / refuser (1er niveau)</li>
                <li>✅ Voir les demandes de son équipe</li>
                <li>✅ Consulter la liste de son équipe</li>
                <li>✅ Droits Employé inclus</li>
                <li>❌ Accès admin limité</li>
              </ul>
            )}
            {form.role === 'ADMIN_RH' && (
              <ul style={{ listStyle: 'none', fontSize: 12, color: 'var(--text-secondary)', lineHeight: 2 }}>
                <li>✅ Accès total à la plateforme</li>
                <li>✅ Validation finale des congés</li>
                <li>✅ Gestion des comptes et soldes</li>
                <li>✅ Configuration des types de congé</li>
                <li>✅ Export PDF des attestations</li>
                <li>⚠️ Compte sensible à sécuriser</li>
              </ul>
            )}
          </div>

          {/* Aperçu en temps réel */}
          {(form.nom || form.prenom || form.email) && (
            <div className="card">
              <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
                👤 Aperçu du compte
              </h3>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px', background: 'rgba(255,255,255,0.03)',
                borderRadius: 8, border: '1px solid var(--border)'
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: '50%',
                  background: `linear-gradient(135deg, ${roleConf.border}, var(--primary))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 14, color: 'white', flexShrink: 0,
                }}>
                  {(form.prenom[0] || '?').toUpperCase()}{(form.nom[0] || '').toUpperCase()}
                </div>
                <div>
                  <p style={{ fontWeight: 600, fontSize: 13, color: 'var(--text-primary)' }}>
                    {form.prenom || '—'} {form.nom || '—'}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    {form.email || 'email@...'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreerUtilisateur;
