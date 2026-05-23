import React, { useEffect, useState } from 'react';
import { notifAPI } from '../api';
import { Notification } from '../types';
import { Loader, EmptyState, formatDateTime } from '../components/Utils';
import { Bell, Check, Trash } from 'lucide-react';
import toast from 'react-hot-toast';

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = () => {
    setLoading(true);
    notifAPI.getAll()
      .then(res => setNotifications(res.data))
      .catch(() => toast.error('Impossible de charger les notifications'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notifAPI.marquerLue(id);
      loadNotifications();
    } catch {
      toast.error('Erreur lors du traitement');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notifAPI.marquerTout();
      toast.success('Toutes les notifications ont été marquées comme lues');
      loadNotifications();
    } catch {
      toast.error('Erreur lors du traitement');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <div className="topbar">
        <div className="page-title">
          <h1>🔔 Mes Notifications</h1>
          <p>Restez informé des changements de statuts et des validations</p>
        </div>
        {notifications.some(n => !n.lu) && (
          <div className="topbar-actions">
            <button className="btn btn-ghost btn-sm" onClick={handleMarkAllAsRead}>
              Tout marquer comme lu
            </button>
          </div>
        )}
      </div>

      <div className="card">
        {notifications.filter(n => !n.lu).length === 0 ? (
          <EmptyState icon="🎉" title="Tout est à jour !" desc="Vous n'avez aucune nouvelle notification." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.filter(n => !n.lu).map(n => (
              <div
                key={n.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 16,
                  padding: 16,
                  background: 'rgba(99, 102, 241, 0.05)',
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  transition: 'background 0.2s ease',
                  position: 'relative'
                }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--primary-light)',
                  flexShrink: 0
                }}>
                  <Bell size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    fontWeight: 600
                  }}>
                    {n.message}
                  </p>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'inline-block' }}>
                    {formatDateTime(n.createdAt)}
                  </span>
                </div>
                <button
                  className="btn btn-ghost btn-sm btn-icon"
                  onClick={() => handleMarkAsRead(n.id)}
                  title="Marquer comme lu"
                  style={{ position: 'absolute', top: 12, right: 12 }}
                >
                  <Check size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
