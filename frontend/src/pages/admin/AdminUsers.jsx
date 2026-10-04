import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  RefreshCw, 
  UserCheck, 
  UserX, 
  Package, 
  ChevronRight, 
  X,
  Mail,
  Phone,
  BookOpen,
  Calendar,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { fetchAdminUsers, fetchUserDetails, updateUserStatus } from '../../services/api';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=400&q=80';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  // Selected User Drilldown (User -> Reports relationship)
  const [selectedUser, setSelectedUser] = useState(null);
  const [userReports, setUserReports] = useState([]);
  const [userClaims, setUserClaims] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const res = await fetchAdminUsers({
        search: search.trim() || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        department: departmentFilter !== 'all' ? departmentFilter : undefined
      });
      if (res.success) {
        setUsers(res.users);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [statusFilter, departmentFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadUsers();
  };

  const handleInspectUser = async (user) => {
    try {
      setSelectedUser(user);
      setDetailModalOpen(true);
      setDetailLoading(true);
      const res = await fetchUserDetails(user._id);
      if (res.success) {
        setSelectedUser(res.user);
        setUserReports(res.reports || []);
        setUserClaims(res.claims || []);
      }
    } catch (err) {
      console.error('Failed to load user details:', err);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleToggleStatus = async (user, e) => {
    if (e) e.stopPropagation();
    const newStatus = user.status === 'inactive' ? 'active' : 'inactive';
    const actionWord = newStatus === 'active' ? 'activate' : 'deactivate';

    if (window.confirm(`Are you sure you want to ${actionWord} the account for ${user.name}?`)) {
      try {
        const res = await updateUserStatus(user._id, newStatus);
        if (res.success) {
          setUsers(prev => prev.map(u => u._id === user._id ? { ...u, status: newStatus, isActive: newStatus === 'active' } : u));
          if (selectedUser && selectedUser._id === user._id) {
            setSelectedUser(prev => ({ ...prev, status: newStatus, isActive: newStatus === 'active' }));
          }
        }
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to update user status');
      }
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <Users size={13} />
            <span>CAMPUS USER DIRECTORY</span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            User Accounts & Profiles
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Inspect registered students and faculty from <code>lost_found_users_db.users</code> and drill down into their filed reports.
          </p>
        </div>

        <button
          onClick={loadUsers}
          disabled={loading}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Users</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-main)',
        borderRadius: '12px',
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '1rem'
      }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '240px' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '380px' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or Student ID..."
              style={{
                width: '100%',
                padding: '0.55rem 0.85rem 0.55rem 2.3rem',
                borderRadius: '8px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.86rem',
                color: 'var(--text-primary)',
                boxSizing: 'border-box'
              }}
            />
          </div>
          <button type="submit" className="btn-primary" style={{ padding: '0.55rem 0.95rem', fontSize: '0.82rem' }}>
            Search
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <Filter size={15} />
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.82rem',
                color: 'var(--text-primary)'
              }}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive / Suspended</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <span>Dept:</span>
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              style={{
                padding: '0.45rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.82rem',
                color: 'var(--text-primary)'
              }}
            >
              <option value="all">All Departments</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="AIML">AIML</option>
              <option value="IT">IT</option>
              <option value="Administration">Administration</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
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
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>User Identity</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Department / Role</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Contact Info</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Reports Filed</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Account Status</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    Loading user records from MongoDB...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No users matching criteria found in lost_found_users_db.
                  </td>
                </tr>
              ) : (
                users.map(u => (
                  <tr 
                    key={u._id} 
                    onClick={() => handleInspectUser(u)}
                    style={{ 
                      borderBottom: '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--forest-green)',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                          fontSize: '0.82rem',
                          flexShrink: 0
                        }}>
                          {u.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{u.name}</div>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            ID: {u._id} {u.studentId ? `• ${u.studentId}` : ''}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{u.department || 'General'}</div>
                      <span style={{
                        fontSize: '0.68rem',
                        textTransform: 'uppercase',
                        fontWeight: 700,
                        color: u.role === 'admin' ? '#143826' : 'var(--text-secondary)'
                      }}>
                        Role: {u.role || 'user'}
                      </span>
                    </td>

                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ color: 'var(--text-primary)', fontSize: '0.82rem' }}>{u.email}</div>
                      {u.phone && <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{u.phone}</div>}
                    </td>

                    <td style={{ padding: '0.9rem 1rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        backgroundColor: 'var(--sage-accent)',
                        color: 'var(--sage-text)',
                        padding: '0.15rem 0.55rem',
                        borderRadius: '9999px',
                        fontSize: '0.76rem',
                        fontWeight: 700
                      }}>
                        <Package size={12} />
                        <span>{u.reportCount || 0} reports</span>
                      </span>
                    </td>

                    <td style={{ padding: '0.9rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.18rem 0.6rem',
                        borderRadius: '9999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        backgroundColor: u.status === 'inactive' ? '#fee2e2' : '#dcfce7',
                        color: u.status === 'inactive' ? '#b91c1c' : '#15803d'
                      }}>
                        {u.status || 'Active'}
                      </span>
                    </td>

                    <td style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={(e) => handleToggleStatus(u, e)}
                          title={u.status === 'inactive' ? 'Activate Account' : 'Deactivate Account'}
                          style={{
                            padding: '0.35rem 0.65rem',
                            borderRadius: '6px',
                            border: `1px solid ${u.status === 'inactive' ? '#bbf7d0' : '#fee2e2'}`,
                            backgroundColor: u.status === 'inactive' ? '#f0fdf4' : '#fef2f2',
                            color: u.status === 'inactive' ? '#15803d' : '#b91c1c',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            cursor: 'pointer'
                          }}
                        >
                          {u.status === 'inactive' ? 'Activate' : 'Deactivate'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleInspectUser(u)}
                          style={{
                            padding: '0.35rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-main)',
                            backgroundColor: 'var(--bg-page)',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.2rem',
                            cursor: 'pointer'
                          }}
                        >
                          <span>Reports</span>
                          <ChevronRight size={13} />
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

      {/* User Drilldown Modal (User -> Reports relationship) */}
      {detailModalOpen && selectedUser && (
        <div style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(25, 28, 29, 0.65)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1.25rem'
        }}>
          <div style={{
            width: '100%',
            maxWidth: '780px',
            maxHeight: '90vh',
            backgroundColor: 'var(--bg-card)',
            borderRadius: '16px',
            border: '1px solid var(--border-main)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}>
            {/* Modal Header */}
            <div style={{
              padding: '1.25rem 1.5rem',
              borderBottom: '1px solid var(--border-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: 'var(--bg-page)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--forest-green)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '1rem'
                }}>
                  {selectedUser.name?.charAt(0)}
                </div>
                <div>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                    {selectedUser.name}
                  </h2>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    User ID: {selectedUser._id} • {selectedUser.department}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setDetailModalOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
              {/* User Metadata Overview */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '0.75rem',
                backgroundColor: 'var(--bg-page)',
                padding: '1rem',
                borderRadius: '10px',
                border: '1px solid var(--border-main)',
                marginBottom: '1.5rem'
              }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>EMAIL ADDRESS</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{selectedUser.email}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>PHONE NUMBER</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{selectedUser.phone || 'None recorded'}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>STUDENT / STAFF ID</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{selectedUser.studentId || 'None'}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>ACCOUNT STATUS</span>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: selectedUser.status === 'inactive' ? '#b91c1c' : '#15803d'
                  }}>
                    {selectedUser.status || 'Active'}
                  </span>
                </div>
              </div>

              {/* User -> Reports Relationship List */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                    Item Reports Filed by this User ({userReports.length})
                  </h3>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Matched via reportedBy: "{selectedUser._id}"
                  </span>
                </div>

                {detailLoading ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>Loading user reports...</p>
                ) : userReports.length === 0 ? (
                  <div style={{ padding: '1.5rem', textAlign: 'center', backgroundColor: 'var(--bg-page)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    This user has not filed any lost or found item reports.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    {userReports.map(rep => (
                      <div key={rep._id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.75rem 1rem',
                        borderRadius: '10px',
                        backgroundColor: 'var(--bg-page)',
                        border: '1px solid var(--border-main)'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                          <img
                            src={rep.imageUrl || FALLBACK_IMAGE}
                            alt={rep.title}
                            onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                            style={{ width: '42px', height: '42px', borderRadius: '8px', objectFit: 'cover' }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.88rem' }}>
                              {rep.title}
                            </div>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                              ID: {rep._id} • {new Date(rep.dateReported || rep.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{
                            textTransform: 'uppercase',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            padding: '0.15rem 0.45rem',
                            borderRadius: '4px',
                            backgroundColor: rep.type === 'lost' ? 'var(--lost-accent)' : 'var(--found-accent)',
                            color: rep.type === 'lost' ? 'var(--lost-text)' : 'var(--found-text)'
                          }}>
                            {rep.type}
                          </span>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            padding: '0.15rem 0.45rem',
                            borderRadius: '9999px',
                            backgroundColor: rep.status === 'active' ? '#dcfce7' : '#fef3c7',
                            color: rep.status === 'active' ? '#15803d' : '#b45309'
                          }}>
                            {rep.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1rem 1.5rem',
              borderTop: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-page)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <button
                type="button"
                onClick={() => handleToggleStatus(selectedUser)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  border: `1px solid ${selectedUser.status === 'inactive' ? '#bbf7d0' : '#fee2e2'}`,
                  backgroundColor: selectedUser.status === 'inactive' ? '#f0fdf4' : '#fef2f2',
                  color: selectedUser.status === 'inactive' ? '#15803d' : '#b91c1c',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
              >
                {selectedUser.status === 'inactive' ? 'Activate User Account' : 'Deactivate User Account'}
              </button>

              <button
                type="button"
                onClick={() => setDetailModalOpen(false)}
                className="btn-secondary"
                style={{ padding: '0.5rem 1.1rem', fontSize: '0.84rem' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
