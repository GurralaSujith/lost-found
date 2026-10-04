import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Users, 
  PackageOpen, 
  CheckCircle2, 
  AlertTriangle, 
  FileCheck2, 
  ScrollText, 
  RefreshCw,
  Search,
  Archive,
  ArrowRight,
  Database,
  ExternalLink,
  Trash2,
  Eye
} from 'lucide-react';
import { fetchAdminStats, deleteAdminItem, updateAdminItemStatus } from '../../services/api';
import ReportDetailModal from '../../components/admin/ReportDetailModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=400&q=80';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchAdminStats();
      if (res.success) {
        setStats(res.stats);
        setRecentReports(res.recentReports || []);
        setRecentUsers(res.recentUsers || []);
        setRecentLogs(res.recentLogs || []);
      }
    } catch (err) {
      console.error('Failed to load admin stats:', err);
      setError('Unable to load telemetry from MongoDB Atlas. Please ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleOpenDetail = (item) => {
    setSelectedItem(item);
    setDetailModalOpen(true);
  };

  const handleOpenDelete = (item) => {
    setSelectedItem(item);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async (itemId) => {
    try {
      setDeleting(true);
      await deleteAdminItem(itemId);
      setDeleteModalOpen(false);
      setDetailModalOpen(false);
      setSelectedItem(null);
      // Refresh telemetry
      await loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete report');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (itemId, status) => {
    try {
      await updateAdminItemStatus(itemId, status);
      await loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Title & Refresh */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <ShieldCheck size={13} />
            <span>CAMPUS SECURITY COMMAND</span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            System Telemetry & Moderation
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Real-time synchronization across 5 MongoDB Atlas cluster databases.
          </p>
        </div>

        <button
          onClick={loadDashboardData}
          disabled={loading}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>Sync Live Telemetry</span>
        </button>
      </div>

      {error && (
        <div style={{ padding: '1rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', color: '#b91c1c', marginBottom: '1.5rem', fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      {/* KPI Real Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {/* Total Users */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total Users</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
            {loading ? '...' : (stats?.totalUsers || 0)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'block' }}>
            In lost_found_users_db
          </span>
        </div>

        {/* Total Lost */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Lost Inquiries</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'var(--lost-accent)', color: 'var(--lost-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Search size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--lost-text)', lineHeight: 1.1 }}>
            {loading ? '...' : (stats?.totalLost || 0)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'block' }}>
            Reported missing
          </span>
        </div>

        {/* Total Found */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Found Items</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: 'var(--found-accent)', color: 'var(--found-text)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Archive size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--found-text)', lineHeight: 1.1 }}>
            {loading ? '...' : (stats?.totalFound || 0)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'block' }}>
            Registered in custody
          </span>
        </div>

        {/* Active Reports */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Cases</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#b45309', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <PackageOpen size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#b45309', lineHeight: 1.1 }}>
            {loading ? '...' : (stats?.activeReports || 0)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'block' }}>
            Awaiting resolution
          </span>
        </div>

        {/* Resolved Reports */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Recovered</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#dcfce7', color: '#15803d', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle2 size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#15803d', lineHeight: 1.1 }}>
            {loading ? '...' : (stats?.resolvedReports || 0)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'block' }}>
            Returned to owners
          </span>
        </div>

        {/* Pending Claims */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '12px', padding: '1.25rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Pending Claims</span>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#f3e8ff', color: '#7e22ce', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <FileCheck2 size={17} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#7e22ce', lineHeight: 1.1 }}>
            {loading ? '...' : (stats?.pendingClaims || 0)}
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.35rem', display: 'block' }}>
            In claims database
          </span>
        </div>
      </div>

      {/* Main Grid: Recent Reports & Recent Users */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Recent Reports Table */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Recent Item Reports
              </h2>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                Directly from lost_found_items_db
              </span>
            </div>
            <Link to="/admin/reports" style={{ fontSize: '0.82rem', color: 'var(--forest-green)', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-main)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '0.6rem 0.5rem', fontWeight: 600 }}>Item</th>
                  <th style={{ padding: '0.6rem 0.5rem', fontWeight: 600 }}>Type</th>
                  <th style={{ padding: '0.6rem 0.5rem', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '0.6rem 0.5rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentReports.length === 0 ? (
                  <tr>
                    <td colSpan="4" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                      No reports found in database.
                    </td>
                  </tr>
                ) : (
                  recentReports.map(item => (
                    <tr key={item._id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          <img
                            src={item.imageUrl || FALLBACK_IMAGE}
                            alt={item.title}
                            onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                            style={{ width: '38px', height: '38px', borderRadius: '8px', objectFit: 'cover', backgroundColor: 'var(--bg-subtle)' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {item.title}
                            </div>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                              {item._id}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <span style={{
                          textTransform: 'uppercase',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          padding: '0.15rem 0.45rem',
                          borderRadius: '4px',
                          backgroundColor: item.type === 'lost' ? 'var(--lost-accent)' : 'var(--found-accent)',
                          color: item.type === 'lost' ? 'var(--lost-text)' : 'var(--found-text)'
                        }}>
                          {item.type}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem' }}>
                        <span style={{
                          fontSize: '0.72rem',
                          padding: '0.15rem 0.45rem',
                          borderRadius: '9999px',
                          backgroundColor: item.status === 'active' ? '#dcfce7' : '#fef3c7',
                          color: item.status === 'active' ? '#15803d' : '#b45309',
                          fontWeight: 600,
                          textTransform: 'capitalize'
                        }}>
                          {item.status || 'Active'}
                        </span>
                      </td>
                      <td style={{ padding: '0.75rem 0.5rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(item)}
                            title="Inspect Report"
                            style={{
                              padding: '0.35rem',
                              borderRadius: '6px',
                              border: '1px solid var(--border-main)',
                              backgroundColor: 'var(--bg-page)',
                              cursor: 'pointer',
                              color: 'var(--text-primary)'
                            }}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDelete(item)}
                            title="Delete Report"
                            style={{
                              padding: '0.35rem',
                              borderRadius: '6px',
                              border: '1px solid #fee2e2',
                              backgroundColor: '#fef2f2',
                              cursor: 'pointer',
                              color: '#b91c1c'
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Users Card */}
        <div style={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-main)', borderRadius: '14px', padding: '1.5rem', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                Registered Accounts
              </h2>
              <span style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                From lost_found_users_db
              </span>
            </div>
            <Link to="/admin/users" style={{ fontSize: '0.82rem', color: 'var(--forest-green)', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
              <span>View All</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {recentUsers.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem 0' }}>No users found.</p>
            ) : (
              recentUsers.map(u => (
                <div key={u._id} style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0.75rem 0.85rem',
                  borderRadius: '10px',
                  backgroundColor: 'var(--bg-page)',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--forest-green)',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '0.78rem'
                    }}>
                      {u.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {u.name}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {u.email}
                      </span>
                    </div>
                  </div>

                  <span style={{
                    fontSize: '0.68rem',
                    padding: '0.12rem 0.5rem',
                    borderRadius: '9999px',
                    backgroundColor: u.status === 'inactive' ? '#fee2e2' : '#e2f5ea',
                    color: u.status === 'inactive' ? '#b91c1c' : '#143826',
                    fontWeight: 700,
                    textTransform: 'uppercase'
                  }}>
                    {u.status || 'Active'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Detail and Delete Modals */}
      <ReportDetailModal
        isOpen={detailModalOpen}
        item={selectedItem}
        onClose={() => setDetailModalOpen(false)}
        onDeleteRequest={(item) => {
          setDetailModalOpen(false);
          handleOpenDelete(item);
        }}
        onStatusChange={handleStatusChange}
      />

      <DeleteConfirmModal
        isOpen={deleteModalOpen}
        item={selectedItem}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        isDeleting={deleting}
      />
    </div>
  );
}
