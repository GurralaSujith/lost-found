import React, { useState, useEffect } from 'react';
import { ScrollText, RefreshCw, Shield, Clock, CheckCircle2, AlertCircle, Filter } from 'lucide-react';
import { fetchAuditLogs } from '../../services/api';

export default function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('all');

  const loadLogs = async () => {
    try {
      setLoading(true);
      const res = await fetchAuditLogs();
      if (res.success) {
        setLogs(res.logs || []);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = filterAction === 'all' 
    ? logs 
    : logs.filter(l => l.action?.toLowerCase().includes(filterAction.toLowerCase()));

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <ScrollText size={13} />
            <span>CHAIN OF CUSTODY & AUDIT</span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            System Audit Logs
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Immutable administrative event stream recorded in <code>lost_found_admin_db.audit_logs</code>.
          </p>
        </div>

        <button
          onClick={loadLogs}
          disabled={loading}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Logs</span>
        </button>
      </div>

      {/* Filter */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-main)',
        borderRadius: '12px',
        padding: '0.85rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          <Filter size={16} />
          <span style={{ fontWeight: 600 }}>Filter Action:</span>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-page)',
              fontSize: '0.82rem',
              color: 'var(--text-primary)'
            }}
          >
            <option value="all">All Actions</option>
            <option value="ADMIN_LOGIN">ADMIN_LOGIN</option>
            <option value="DELETE_REPORT">DELETE_REPORT</option>
            <option value="UPDATE_REPORT_STATUS">UPDATE_REPORT_STATUS</option>
            <option value="DEACTIVATE_USER">DEACTIVATE_USER</option>
            <option value="ACTIVATE_USER">ACTIVATE_USER</option>
            <option value="UPDATE_CLAIM_STATUS">UPDATE_CLAIM_STATUS</option>
          </select>
        </div>

        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Displaying {filteredLogs.length} logged administrative operations
        </span>
      </div>

      {/* Audit Log Table */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-main)',
        borderRadius: '14px',
        overflow: 'hidden',
        boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--bg-page)', borderBottom: '1px solid var(--border-main)', textAlign: 'left', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Timestamp</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Action Code</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Performer</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Description</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Target</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600, textAlign: 'right' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                    Loading audit stream from lost_found_admin_db...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                    No audit records matching filter criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr
                    key={log._id}
                    style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background-color 0.15s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(log.timestamp || log.createdAt).toLocaleString()}
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.15rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        backgroundColor: log.action.includes('DELETE') ? '#fee2e2' : log.action.includes('LOGIN') ? '#e0f2fe' : 'var(--sage-accent)',
                        color: log.action.includes('DELETE') ? '#b91c1c' : log.action.includes('LOGIN') ? '#0369a1' : 'var(--sage-text)'
                      }}>
                        {log.action}
                      </span>
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.82rem' }}>
                        {log.performerName || log.adminId || 'Administrator'}
                      </div>
                      {log.ipAddress && (
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                          IP: {log.ipAddress}
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '0.85rem 1rem', maxWidth: '320px' }}>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
                        {log.description || log.details || 'Administrative operation'}
                      </p>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      {log.targetType ? `${log.targetType}: ${log.targetId || 'N/A'}` : 'System'}
                    </td>

                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        color: '#15803d',
                        fontSize: '0.76rem',
                        fontWeight: 700
                      }}>
                        <CheckCircle2 size={13} />
                        <span>Success</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
