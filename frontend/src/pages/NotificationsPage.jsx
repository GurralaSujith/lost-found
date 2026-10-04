import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bell, 
  CheckCircle2, 
  GitCompare, 
  ShieldCheck, 
  Info, 
  ArrowRight, 
  CheckCheck, 
  RefreshCw 
} from 'lucide-react';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '../services/api';

export default function NotificationsPage({ onRefreshNotifications = () => {} }) {
  const [data, setData] = useState({ grouped: { today: [], yesterday: [], earlier: [] }, unreadCount: 0 });
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetchNotifications();
      if (res.success) {
        setData(res);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkOne = async (id) => {
    try {
      await markNotificationRead(id);
      loadNotifications();
      onRefreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsRead();
      loadNotifications();
      onRefreshNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const renderIcon = (type) => {
    switch (type) {
      case 'match':
        return <GitCompare size={18} color="var(--amber-text)" />;
      case 'claim':
        return <ShieldCheck size={18} color="var(--found-text)" />;
      default:
        return <Info size={18} color="var(--forest-green)" />;
    }
  };

  const renderSection = (title, items) => {
    if (!items || items.length === 0) return null;

    return (
      <div style={{ marginBottom: '2rem' }}>
        <h3 className="label-caps" style={{ marginBottom: '0.75rem', color: 'var(--text-muted)' }}>
          {title} ({items.length})
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {items.map((item) => (
            <div
              key={item._id}
              className="reclaim-card"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                padding: '0.9rem 1.15rem',
                borderLeft: !item.isRead ? '3px solid var(--forest-green)' : '1px solid var(--border-card)',
                backgroundColor: !item.isRead ? '#ffffff' : 'var(--bg-page)'
              }}
            >
              <div style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                backgroundColor: 'var(--bg-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                {renderIcon(item.type)}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <h4 style={{ fontSize: '0.94rem', fontWeight: !item.isRead ? 700 : 600 }}>
                    {item.title}
                  </h4>
                  {!item.isRead && (
                    <span style={{
                      width: '7px',
                      height: '7px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--forest-green)'
                    }} />
                  )}
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {item.message}
                </p>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.2rem' }}>
                  {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                {item.link && (
                  <Link
                    to={item.link}
                    onClick={() => handleMarkOne(item._id)}
                    className="btn-secondary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.76rem' }}
                  >
                    <span>View</span>
                    <ArrowRight size={13} />
                  </Link>
                )}

                {!item.isRead && (
                  <button
                    onClick={() => handleMarkOne(item._id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text-muted)',
                      fontSize: '0.74rem',
                      cursor: 'pointer',
                      padding: '0.35rem'
                    }}
                    title="Mark as read"
                  >
                    <CheckCircle2 size={16} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2.1rem', lineHeight: 1.15 }}>Notification Center</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Alerts regarding your reports, AI matching candidates, and administrative claim outcomes.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {data.unreadCount > 0 && (
            <button
              onClick={handleMarkAll}
              className="btn-secondary"
              style={{ fontSize: '0.8rem', padding: '0.45rem 0.9rem' }}
            >
              <CheckCheck size={15} />
              <span>Mark all read ({data.unreadCount})</span>
            </button>
          )}

          <button
            onClick={loadNotifications}
            style={{
              background: 'none',
              border: '1px solid var(--border-card)',
              borderRadius: '8px',
              padding: '0.45rem 0.85rem',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              backgroundColor: 'var(--bg-card)'
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
          <p>Querying notification events from MongoDB Atlas...</p>
        </div>
      ) : (!data.grouped.today.length && !data.grouped.yesterday.length && !data.grouped.earlier.length) ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-secondary)' }}>
          <Bell size={40} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>All caught up</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No unread alerts or notifications at this time.</p>
        </div>
      ) : (
        <div>
          {renderSection('Today', data.grouped.today)}
          {renderSection('Yesterday', data.grouped.yesterday)}
          {renderSection('Earlier', data.grouped.earlier)}
        </div>
      )}
    </div>
  );
}
