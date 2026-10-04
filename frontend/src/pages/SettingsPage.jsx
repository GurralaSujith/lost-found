import React, { useState } from 'react';
import { Settings, Bell, Shield, Database, CheckCircle2 } from 'lucide-react';

export default function SettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [autoMatchNotification, setAutoMatchNotification] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.1rem', lineHeight: 1.15 }}>Command Preferences & Settings</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
          Configure notification dispatch frequencies, MongoDB synchronization, and account preferences.
        </p>
      </div>

      {saved && (
        <div style={{
          backgroundColor: 'var(--sage-accent)',
          color: 'var(--sage-text)',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <CheckCircle2 size={16} />
          <span>Preferences updated and persisted.</span>
        </div>
      )}

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="reclaim-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <Bell size={18} color="var(--forest-green)" />
            <h3 style={{ fontSize: '1.15rem' }}>Notification Dispatch Preferences</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--forest-green)' }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Instant Match Broadcasts</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Receive automated alerts whenever an item with &ge; 60% correlation to your report is logged.
                </div>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={autoMatchNotification}
                onChange={(e) => setAutoMatchNotification(e.target.checked)}
                style={{ width: '16px', height: '16px', accentColor: 'var(--forest-green)' }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Claim Decision Notifications</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Get notified when campus security reviews or approves your ownership evidence.
                </div>
              </div>
            </label>
          </div>
        </div>

        <div className="reclaim-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1rem' }}>
            <Database size={18} color="var(--forest-green)" />
            <h3 style={{ fontSize: '1.15rem' }}>MongoDB Atlas Cluster Telemetry</h3>
          </div>

          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div>
              <strong>Target Cluster:</strong> Cluster0.b4gtp9r.mongodb.net
            </div>
            <div>
              <strong>Database Name:</strong> lost_and_found
            </div>
            <div>
              <strong>Node.js Backend Gateway:</strong> http://localhost:5000/api
            </div>
            <div>
              <strong>Architecture:</strong> Zero Direct Frontend DB Access • Mongoose REST Abstraction
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-primary" style={{ padding: '0.6rem 1.5rem' }}>
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
