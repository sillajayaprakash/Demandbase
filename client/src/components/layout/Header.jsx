import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../utils/api';
import { Button } from '../common/Button';

export function Header({ onMenuToggle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiRequest('/notifications?limit=10');
      setNotifications(res.data?.notifications || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch {
      // Ignore transient notification fetch errors in header
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' });
      fetchNotifications();
    } catch {
      // Ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' });
      fetchNotifications();
    } catch {
      // Ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onMenuToggle}
          aria-label="Toggle navigation menu"
        >
          ☰
        </button>
        <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>
          B2B Sales &amp; Marketing Intelligence
        </span>
      </div>
      <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', position: 'relative' }}>
        {user && (
          <div style={{ position: 'relative' }}>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setOpen((prev) => !prev);
                fetchNotifications();
              }}
            >
              Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
            </Button>
            {open && (
              <div
                className="card"
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '110%',
                  width: '320px',
                  maxHeight: '360px',
                  overflowY: 'auto',
                  zIndex: 50,
                  padding: '0.75rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <strong style={{ fontSize: '0.9rem' }}>Notifications</strong>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllRead}
                      style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '0.8rem' }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', margin: 0 }}>
                    No notifications yet.
                  </p>
                ) : (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {notifications.map((n) => (
                      <li
                        key={n._id}
                        style={{
                          padding: '0.5rem',
                          borderRadius: 'var(--radius-sm)',
                          background: n.readAt ? 'transparent' : 'var(--color-bg-subtle, #f3f4f6)',
                          borderBottom: '1px solid var(--color-border)',
                        }}
                      >
                        <div style={{ fontSize: '0.85rem', fontWeight: n.readAt ? 400 : 600 }}>{n.title}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{n.message}</div>
                        {!n.readAt && (
                          <button
                            type="button"
                            onClick={() => handleMarkRead(n._id)}
                            style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', fontSize: '0.75rem', padding: 0, marginTop: '0.25rem' }}
                          >
                            Mark read
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
        {user && (
          <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
            {user.name} ({user.role})
          </span>
        )}
        <Button type="button" variant="secondary" onClick={handleLogout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
