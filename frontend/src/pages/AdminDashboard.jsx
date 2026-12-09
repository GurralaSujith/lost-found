import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Users, 
  PackageOpen, 
  Layers, 
  CheckCircle2, 
  AlertTriangle, 
  GitCompare, 
  ScrollText, 
  RefreshCw,
  Search,
  ExternalLink,
  Trash2,
  CheckCircle,
  FileCheck2
} from 'lucide-react';
import { 
  fetchAdminStats, 
  fetchAuditLogs, 
  fetchReports, 
  fetchUsers, 
  fetchItems,
  deleteItem,
  updateReportStatus
} from '../services/api';
import ItemImage from '../components/ItemImage';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'items' | 'reports' | 'audit'
  const [stats, setStats] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, logsRes, reportsRes, usersRes, itemsRes] = await Promise.all([
        fetchAdminStats(),
        fetchAuditLogs(),
        fetchReports(),
        fetchUsers(),
        fetchItems()
      ]);

      if (statsRes.success) setStats(statsRes.stats);
      if (logsRes.success) setAuditLogs(logsRes.logs);
      if (reportsRes.success) setReports(reportsRes.reports);
      if (usersRes.success) setUsers(usersRes.users);
      if (itemsRes.success) setItems(itemsRes.items);
    } catch (err) {
      console.error('Failed to load admin telemetry:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleDeleteItem = async (id) => {
    if (window.confirm('Are you sure you want to permanently remove this item from the university registry?')) {
      try {
        await deleteItem(id);
        setItems(prev => prev.filter(i => i._id !== id));
      } catch (err) {
        console.error('Failed to delete item:', err);
      }
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      await updateReportStatus(reportId, { status: 'resolved' });
      setReports(prev => prev.map(r => r._id === reportId ? { ...r, status: 'resolved' } : r));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Admin Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <ShieldCheck size={13} />
            <span>CAMPUS SECURITY COMMAND</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', lineHeight: 1.15 }}>Command Center & Audit</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
            System-wide telemetry, user authorization, chain of custody logs, and listing moderation.
          </p>
        </div>

        <button
          onClick={loadAdminData}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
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
          <span>Sync Admin Telemetry</span>
        </button>
      </div>

      {/* Admin Stat Cards (Real MongoDB aggregation) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem'
      }}>
        <div className="stat-card">
          <div className="stat-header">
            <span className="label-caps">Total Users</span>
            <Users size={16} color="var(--text-muted)" />
          </div>
          <div className="stat-value">{stats?.totalUsers ?? users.length}</div>
          <div className="stat-sub">Campus members & security</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="label-caps">Active Reports</span>
            <PackageOpen size={16} color="var(--text-muted)" />
          </div>
          <div className="stat-value">{stats?.activeReports ?? 0}</div>
          <div className="stat-sub">Cases currently open</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="label-caps">Pending Claims</span>
            <Layers size={16} color="var(--amber-text)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--amber-text)' }}>
            {stats?.pendingClaims ?? 0}
          </div>
          <div className="stat-sub">Awaiting verification</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="label-caps">Recovered Items</span>
            <CheckCircle2 size={16} color="var(--found-text)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--found-text)' }}>
            {stats?.successfulRecoveries ?? 0}
          </div>
          <div className="stat-sub">Returned to rightful owners</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="label-caps">Reported Disputes</span>
            <AlertTriangle size={16} color="var(--lost-text)" />
          </div>
          <div className="stat-value" style={{ color: 'var(--lost-text)' }}>
            {stats?.reportedListings ?? reports.length}
          </div>
          <div className="stat-sub">Flagged listing tickets</div>
        </div>

        <div className="stat-card">
          <div className="stat-header">
            <span className="label-caps">Total Matches</span>
            <GitCompare size={16} color="var(--text-muted)" />
          </div>
          <div className="stat-value">{stats?.totalMatches ?? 0}</div>
          <div className="stat-sub">Pairing correlations</div>
        </div>
      </div>

      {/* Admin Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        {[
          { key: 'overview', label: 'Recent System Activity', icon: ScrollText },
          { key: 'items', label: `Manage Items (${items.length})`, icon: PackageOpen },
          { key: 'reports', label: `Reported Disputes (${reports.length})`, icon: AlertTriangle },
          { key: 'users', label: `Registered Users (${users.length})`, icon: Users },
          { key: 'audit', label: `Audit Log Ledger (${auditLogs.length})`, icon: ShieldCheck }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`scope-pill ${activeTab === tab.key ? 'active' : 'inactive'}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.45rem 1rem' }}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {loading ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
          <p>Querying command center telemetry from MongoDB Atlas...</p>
        </div>
      ) : activeTab === 'overview' ? (
        <div className="reclaim-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Live System Audit Activity</h3>
            <span className="label-caps">Immutable Ledger</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {auditLogs.map((log) => (
              <div 
                key={log._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.85rem 1rem',
                  backgroundColor: 'var(--bg-page)',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                    <span style={{
                      backgroundColor: 'var(--forest-green)',
                      color: '#ffffff',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      {log.action}
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                      {log.performerName || log.performedBy?.name || 'Administrator'}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    {log.details}
                  </p>
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                  <div>{new Date(log.createdAt).toLocaleTimeString()}</div>
                  <div>{new Date(log.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : activeTab === 'items' ? (
        <div className="reclaim-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-card)' }}>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Item</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Type</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Category</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Location</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Status</th>
                  <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }} className="label-caps">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id} style={{ borderBottom: '1px solid var(--border-card)' }}>
                    <td style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <ItemImage src={item.imageUrl} alt={item.title} style={{ width: '36px', height: '36px', borderRadius: '6px' }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{item.title}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(item.dateReported).toLocaleDateString()}</div>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>
                        {item.type}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>{item.categoryId?.name}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{item.locationId?.name}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span className={`badge-${item.status}`}>{item.status}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.5rem' }}>
                        <Link to={`/items/${item._id}`} style={{ color: 'var(--forest-green)', padding: '0.3rem' }} title="View details">
                          <ExternalLink size={16} />
                        </Link>
                        <button 
                          onClick={() => handleDeleteItem(item._id)} 
                          style={{ background: 'none', border: 'none', color: 'var(--lost-text)', cursor: 'pointer', padding: '0.3rem' }}
                          title="Delete item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'reports' ? (
        <div className="reclaim-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Moderation Tickets & Flags</h3>
          {reports.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No disputes or flagged listings.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {reports.map((rep) => (
                <div 
                  key={rep._id}
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-card)',
                    backgroundColor: 'var(--bg-page)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                      <span className="badge-claimed">{rep.status}</span>
                      <strong style={{ fontSize: '0.92rem' }}>{rep.reason}</strong>
                    </div>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Item: {rep.itemId?.title || 'Catalogued Item'}
                    </p>
                    {rep.notes && (
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '0.2rem' }}>
                        Notes: "{rep.notes}"
                      </p>
                    )}
                  </div>

                  {rep.status !== 'resolved' && (
                    <button
                      onClick={() => handleResolveReport(rep._id)}
                      className="btn-primary"
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                    >
                      <CheckCircle size={14} />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === 'users' ? (
        <div className="reclaim-card" style={{ padding: '0', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ backgroundColor: 'var(--bg-subtle)', borderBottom: '1px solid var(--border-card)' }}>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">User</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Role</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Student ID / Fac ID</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Department</th>
                  <th style={{ padding: '0.75rem 1rem' }} className="label-caps">Contact</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} style={{ borderBottom: '1px solid var(--border-card)' }}>
                    <td style={{ padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', backgroundColor: 'var(--forest-green)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                        {u.name.charAt(0)}
                      </div>
                      <span style={{ fontWeight: 600 }}>{u.name}</span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span style={{ textTransform: 'capitalize', fontWeight: 600, color: u.role === 'admin' ? 'var(--forest-green)' : 'var(--text-secondary)' }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontFamily: 'var(--font-mono)' }}>{u.studentId || '—'}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{u.department}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{u.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Full Audit Logs */
        <div className="reclaim-card">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>System Security & Audit Log</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {auditLogs.map((log) => (
              <div 
                key={log._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 1rem',
                  backgroundColor: 'var(--bg-page)',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)'
                }}
              >
                <div>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{log.action}</span>
                  <span style={{ color: 'var(--text-muted)', margin: '0 0.5rem' }}>•</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{log.details}</span>
                </div>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
