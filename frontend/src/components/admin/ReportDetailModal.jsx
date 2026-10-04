import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  CheckCircle, 
  MapPin, 
  Tag, 
  Calendar, 
  User, 
  Layers, 
  Edit3, 
  ArrowLeft,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80';

export default function ReportDetailModal({
  isOpen,
  item,
  onClose,
  onDeleteRequest,
  onStatusChange,
  isUpdating = false
}) {
  const [imgSrc, setImgSrc] = useState(item?.imageUrl || FALLBACK_IMAGE);
  const [selectedStatus, setSelectedStatus] = useState(item?.status || 'active');
  const [isEditingStatus, setIsEditingStatus] = useState(false);

  if (!isOpen || !item) return null;

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (onStatusChange && selectedStatus !== item.status) {
      await onStatusChange(item._id, selectedStatus);
      setIsEditingStatus(false);
    }
  };

  const reporterName = item.reportedBy?.name || (typeof item.reportedBy === 'string' ? item.reportedBy : 'Unknown Reporter');
  const reporterEmail = item.reportedBy?.email || '';
  const categoryName = item.categoryId?.name || (typeof item.categoryId === 'string' ? item.categoryId : 'Uncategorized');
  const locationName = item.locationId?.name || (typeof item.locationId === 'string' ? item.locationId : 'Campus Facility');

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(25, 28, 29, 0.65)',
      backdropFilter: 'blur(3px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 900,
      padding: '1.25rem'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '720px',
        maxHeight: '90vh',
        backgroundColor: 'var(--bg-card)',
        borderRadius: '16px',
        border: '1px solid var(--border-main)',
        boxShadow: '0 25px 50px rgba(0,0,0,0.25)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{
          padding: '1.25rem 1.5rem',
          borderBottom: '1px solid var(--border-main)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--bg-page)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <span style={{
              textTransform: 'uppercase',
              fontSize: '0.72rem',
              fontWeight: 800,
              padding: '0.2rem 0.65rem',
              borderRadius: '9999px',
              backgroundColor: item.type === 'lost' ? 'var(--lost-accent)' : 'var(--found-accent)',
              color: item.type === 'lost' ? 'var(--lost-text)' : 'var(--found-text)'
            }}>
              {item.type} Report
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
              ID: {item._id}
            </span>
          </div>

          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 1fr) 1.4fr', gap: '1.5rem' }}>
            {/* Left: Image */}
            <div>
              <div style={{
                width: '100%',
                height: '240px',
                borderRadius: '12px',
                overflow: 'hidden',
                backgroundColor: 'var(--bg-subtle)',
                border: '1px solid var(--border-main)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <img
                  src={imgSrc}
                  alt={item.title}
                  onError={() => setImgSrc(FALLBACK_IMAGE)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover'
                  }}
                />
              </div>

              {/* Status Box */}
              <div style={{
                marginTop: '1rem',
                padding: '0.85rem',
                borderRadius: '10px',
                backgroundColor: 'var(--bg-page)',
                border: '1px solid var(--border-main)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                    Registry Status
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingStatus(!isEditingStatus)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--forest-green)',
                      cursor: 'pointer',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.2rem'
                    }}
                  >
                    <Edit3 size={12} />
                    <span>{isEditingStatus ? 'Cancel' : 'Change'}</span>
                  </button>
                </div>

                {!isEditingStatus ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: item.status === 'active' ? '#16a34a' : '#d97706'
                    }} />
                    <span style={{ textTransform: 'capitalize', fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {item.status || 'Active'}
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleStatusSubmit} style={{ display: 'flex', gap: '0.4rem', marginTop: '0.25rem' }}>
                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      style={{
                        flex: 1,
                        padding: '0.35rem 0.5rem',
                        borderRadius: '6px',
                        border: '1px solid var(--border-main)',
                        backgroundColor: 'var(--bg-card)',
                        fontSize: '0.82rem'
                      }}
                    >
                      <option value="active">Active</option>
                      <option value="under_review">Under Review</option>
                      <option value="claimed">Claimed</option>
                      <option value="returned">Returned</option>
                      <option value="resolved">Resolved</option>
                    </select>
                    <button
                      type="submit"
                      disabled={isUpdating}
                      style={{
                        padding: '0.35rem 0.65rem',
                        borderRadius: '6px',
                        backgroundColor: 'var(--forest-green)',
                        color: '#fff',
                        border: 'none',
                        fontSize: '0.78rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      Save
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Right: Details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 0.5rem', color: 'var(--text-primary)', lineHeight: 1.25 }}>
                  {item.title}
                </h2>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                  {item.description}
                </p>
              </div>

              {/* Attributes Grid */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.75rem',
                backgroundColor: 'var(--bg-page)',
                padding: '1rem',
                borderRadius: '10px',
                border: '1px solid var(--border-main)'
              }}>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>CATEGORY</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{categoryName}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>CAMPUS LOCATION</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{locationName}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>BRAND / MAKE</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.brand || 'None specified'}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>COLOR TONE</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{item.color || 'Unspecified'}</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>REPORTER</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>{reporterName}</span>
                  {reporterEmail && <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{reporterEmail}</span>}
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>DATE REPORTED</span>
                  <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {new Date(item.dateReported || item.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Tags */}
              {item.tags && item.tags.length > 0 && (
                <div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: '0.35rem' }}>
                    SEARCH TAGS
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                    {item.tags.map((t, idx) => (
                      <span key={idx} style={{
                        fontSize: '0.75rem',
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-main)',
                        padding: '0.15rem 0.55rem',
                        borderRadius: '9999px',
                        color: 'var(--text-secondary)'
                      }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer actions */}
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
            onClick={onClose}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-main)',
              backgroundColor: 'var(--bg-card)',
              color: 'var(--text-primary)',
              fontSize: '0.84rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              id="admin-delete-item-modal-btn"
              type="button"
              onClick={() => onDeleteRequest(item)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.55rem 1.15rem',
                borderRadius: '8px',
                border: '1px solid #fee2e2',
                backgroundColor: '#fef2f2',
                color: '#b91c1c',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              <Trash2 size={16} />
              <span>Delete Report</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
