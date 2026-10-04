import React, { useState, useEffect } from 'react';
import { 
  PackageOpen, 
  Search, 
  Filter, 
  RefreshCw, 
  Eye, 
  Trash2, 
  Edit3, 
  MapPin, 
  Tag, 
  Calendar, 
  User, 
  AlertTriangle 
} from 'lucide-react';
import { 
  fetchItems, 
  fetchCategories, 
  fetchLocations, 
  deleteAdminItem, 
  updateAdminItemStatus 
} from '../../services/api';
import ReportDetailModal from '../../components/admin/ReportDetailModal';
import DeleteConfirmModal from '../../components/admin/DeleteConfirmModal';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=400&q=80';

export default function AdminReports({ defaultType = 'all', pageTitle = 'All Item Reports' }) {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState(defaultType);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  // Modals
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState('');

  // Synchronize defaultType when navigating between routes
  useEffect(() => {
    setTypeFilter(defaultType);
  }, [defaultType]);

  const loadMeta = async () => {
    try {
      const [catRes, locRes] = await Promise.all([
        fetchCategories().catch(() => ({ categories: [] })),
        fetchLocations().catch(() => ({ locations: [] }))
      ]);
      if (catRes.categories) setCategories(catRes.categories);
      if (locRes.locations) setLocations(locRes.locations);
    } catch (e) {
      console.warn('Metadata load error:', e);
    }
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      const res = await fetchItems({
        type: typeFilter !== 'all' ? typeFilter : undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        categoryId: categoryFilter !== 'all' ? categoryFilter : undefined,
        locationId: locationFilter !== 'all' ? locationFilter : undefined,
        search: search.trim() || undefined,
        sort
      });
      if (res.success) {
        setItems(res.items || []);
      }
    } catch (err) {
      console.error('Failed to load admin reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeta();
  }, []);

  useEffect(() => {
    loadReports();
  }, [typeFilter, statusFilter, categoryFilter, locationFilter, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadReports();
  };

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
      // Remove deleted item from local state immediately
      setItems(prev => prev.filter(i => i._id !== itemId));
      setDeleteModalOpen(false);
      setDetailModalOpen(false);
      setSelectedItem(null);
      setActionSuccess(`Report ${itemId} was successfully deleted from MongoDB.`);
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete report');
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (itemId, status) => {
    try {
      const res = await updateAdminItemStatus(itemId, status);
      if (res.success) {
        setItems(prev => prev.map(i => i._id === itemId ? { ...i, status } : i));
        if (selectedItem && selectedItem._id === itemId) {
          setSelectedItem(prev => ({ ...prev, status }));
        }
        setActionSuccess(`Status for report ${itemId} updated to ${status}.`);
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update report status');
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <PackageOpen size={13} />
            <span>CAMPUS REGISTRY MODERATION</span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            {pageTitle}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Live records from <code>lost_found_items_db.items</code>. Manage listing status or permanently remove invalid listings.
          </p>
        </div>

        <button
          onClick={loadReports}
          disabled={loading}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Reports</span>
        </button>
      </div>

      {actionSuccess && (
        <div style={{ padding: '0.85rem 1.25rem', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: '10px', color: '#15803d', marginBottom: '1.5rem', fontSize: '0.88rem', fontWeight: 600 }}>
          {actionSuccess}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-main)',
        borderRadius: '12px',
        padding: '1rem 1.25rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem'
      }}>
        {/* Row 1: Search and Type Pills */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '260px' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }}>
              <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="admin-reports-search-input"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search titles, descriptions, brands, tags..."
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

          {/* Type Switcher */}
          <div style={{ display: 'flex', gap: '0.35rem', backgroundColor: 'var(--bg-page)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-main)' }}>
            <button
              type="button"
              onClick={() => setTypeFilter('all')}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: typeFilter === 'all' ? 'var(--forest-green)' : 'transparent',
                color: typeFilter === 'all' ? '#ffffff' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              All Types
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('lost')}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: typeFilter === 'lost' ? 'var(--lost-text)' : 'transparent',
                color: typeFilter === 'lost' ? '#ffffff' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Lost Only
            </button>
            <button
              type="button"
              onClick={() => setTypeFilter('found')}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: typeFilter === 'found' ? 'var(--found-text)' : 'transparent',
                color: typeFilter === 'found' ? '#ffffff' : 'var(--text-secondary)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Found Only
            </button>
          </div>
        </div>

        {/* Row 2: Secondary Dropdown Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', paddingTop: '0.65rem', borderTop: '1px solid var(--border-subtle)' }}>
          {/* Category Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <span>Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.82rem'
              }}
            >
              <option value="all">All Categories</option>
              {categories.map(c => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <span>Facility:</span>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.82rem'
              }}
            >
              <option value="all">All Locations</option>
              {locations.map(l => (
                <option key={l._id} value={l._id}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <span>Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.82rem'
              }}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="under_review">Under Review</option>
              <option value="claimed">Claimed</option>
              <option value="returned">Returned</option>
            </select>
          </div>

          {/* Sort Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.82rem', color: 'var(--text-secondary)', marginLeft: 'auto' }}>
            <span>Sort:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              style={{
                padding: '0.4rem 0.65rem',
                borderRadius: '6px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.82rem'
              }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="value_desc">Highest Value</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Table / Card Container */}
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
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Item & Photo</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Type</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Category & Location</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Reporter</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600, textAlign: 'right' }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                    Loading item reports from lost_found_items_db...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                    No reports matching current filter criteria.
                  </td>
                </tr>
              ) : (
                items.map(item => (
                  <tr
                    key={item._id}
                    style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background-color 0.15s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    {/* Item Image + Title */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                        <img
                          src={item.imageUrl || FALLBACK_IMAGE}
                          alt={item.title}
                          onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                          style={{
                            width: '46px',
                            height: '46px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            backgroundColor: 'var(--bg-subtle)',
                            flexShrink: 0
                          }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--text-primary)', maxWidth: '240px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.title}
                          </div>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                            ID: {item._id} {item.brand ? `• ${item.brand}` : ''}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Type */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        textTransform: 'uppercase',
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        padding: '0.2rem 0.55rem',
                        borderRadius: '4px',
                        backgroundColor: item.type === 'lost' ? 'var(--lost-accent)' : 'var(--found-accent)',
                        color: item.type === 'lost' ? 'var(--lost-text)' : 'var(--found-text)'
                      }}>
                        {item.type}
                      </span>
                    </td>

                    {/* Category & Location */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.82rem' }}>
                        {item.categoryId?.name || (typeof item.categoryId === 'string' ? item.categoryId : 'General')}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {item.locationId?.name || (typeof item.locationId === 'string' ? item.locationId : 'Campus')}
                      </span>
                    </td>

                    {/* Reporter */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 500, fontSize: '0.82rem' }}>
                        {item.reportedBy?.name || (typeof item.reportedBy === 'string' ? item.reportedBy : 'Student')}
                      </div>
                      {item.reportedBy?.email && (
                        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {item.reportedBy.email}
                        </span>
                      )}
                    </td>

                    {/* Date */}
                    <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      {new Date(item.dateReported || item.createdAt).toLocaleDateString()}
                    </td>

                    {/* Status */}
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.18rem 0.6rem',
                        borderRadius: '9999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        backgroundColor: item.status === 'active' ? '#dcfce7' : '#fef3c7',
                        color: item.status === 'active' ? '#15803d' : '#b45309'
                      }}>
                        {item.status || 'Active'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(item)}
                          title="View Full Details"
                          style={{
                            padding: '0.4rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-main)',
                            backgroundColor: 'var(--bg-page)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            color: 'var(--text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenDelete(item)}
                          title="Delete Report"
                          style={{
                            padding: '0.4rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid #fee2e2',
                            backgroundColor: '#fef2f2',
                            fontSize: '0.78rem',
                            fontWeight: 700,
                            color: '#b91c1c',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={14} />
                          <span>Delete</span>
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

      {/* Detail Modal */}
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

      {/* Delete Confirmation Modal */}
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
