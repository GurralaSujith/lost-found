import React, { useState, useEffect } from 'react';
import { 
  FileCheck2, 
  Search, 
  Filter, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ExternalLink,
  Eye,
  X
} from 'lucide-react';
import { fetchAdminClaims, updateAdminClaimStatus } from '../../services/api';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=400&q=80';

export default function AdminClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedClaim, setSelectedClaim] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const loadClaims = async () => {
    try {
      setLoading(true);
      const res = await fetchAdminClaims({
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      if (res.success) {
        setClaims(res.claims || []);
      }
    } catch (err) {
      console.error('Failed to load claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, [statusFilter]);

  const handleUpdateStatus = async (claimId, newStatus) => {
    try {
      const res = await updateAdminClaimStatus(claimId, {
        status: newStatus,
        reviewNotes: reviewNotes || undefined
      });
      if (res.success) {
        setClaims(prev => prev.map(c => c._id === claimId ? { ...c, status: newStatus } : c));
        if (selectedClaim && selectedClaim._id === claimId) {
          setSelectedClaim(prev => ({ ...prev, status: newStatus }));
        }
        setActionSuccess(`Claim ${claimId} marked as ${newStatus}.`);
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update claim status');
    }
  };

  return (
    <div style={{ maxWidth: '1360px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--sage-accent)', color: 'var(--sage-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <FileCheck2 size={13} />
            <span>CAMPUS OWNERSHIP CLAIMS</span>
          </div>
          <h1 style={{ fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
            Ownership Verification & Claims
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.25rem', marginBottom: 0 }}>
            Inspect proof of ownership requests from <code>lost_found_claims_db.claims</code> and authenticate returned custody.
          </p>
        </div>

        <button
          onClick={loadClaims}
          disabled={loading}
          className="btn-secondary"
          style={{ padding: '0.55rem 1rem', fontSize: '0.84rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}
        >
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Claims</span>
        </button>
      </div>

      {actionSuccess && (
        <div style={{ padding: '0.85rem 1.25rem', backgroundColor: '#dcfce7', border: '1px solid #bbf7d0', borderRadius: '10px', color: '#15803d', marginBottom: '1.5rem', fontSize: '0.88rem', fontWeight: 600 }}>
          {actionSuccess}
        </div>
      )}

      {/* Filter Bar */}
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
          <span style={{ fontWeight: 600 }}>Claim Status Filter:</span>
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
            <option value="all">All Claims</option>
            <option value="pending">Pending Review</option>
            <option value="under_review">Under Active Review</option>
            <option value="approved">Approved & Verified</option>
            <option value="rejected">Rejected</option>
            <option value="returned">Returned to Owner</option>
          </select>
        </div>

        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Showing {claims.length} claim submissions
        </span>
      </div>

      {/* Claims Table */}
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
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Claim ID</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Target Item</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Claimant</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Proof / Reason</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Date</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', fontWeight: 600, textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                    Loading claims from lost_found_claims_db...
                  </td>
                </tr>
              ) : claims.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
                    No claims found matching filter.
                  </td>
                </tr>
              ) : (
                claims.map(claim => (
                  <tr
                    key={claim._id}
                    style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background-color 0.15s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td style={{ padding: '0.85rem 1rem', fontFamily: 'monospace', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {claim._id}
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {claim.itemId?.title || 'Unknown Item'}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        Item ID: {claim.itemId?._id || claim.itemId}
                      </span>
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {claim.claimantId?.name || (typeof claim.claimantId === 'string' ? claim.claimantId : 'Student')}
                      </div>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                        {claim.claimantId?.email || ''}
                      </span>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', maxWidth: '240px' }}>
                      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {claim.reason || (Array.isArray(claim.evidence) ? claim.evidence.join(', ') : claim.evidence) || 'Proof submitted'}
                      </p>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {new Date(claim.dateClaimed || claim.submittedAt || claim.createdAt).toLocaleDateString()}
                    </td>

                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.18rem 0.55rem',
                        borderRadius: '9999px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        backgroundColor: claim.status === 'approved' ? '#dcfce7' : claim.status === 'rejected' ? '#fee2e2' : '#fef3c7',
                        color: claim.status === 'approved' ? '#15803d' : claim.status === 'rejected' ? '#b91c1c' : '#b45309'
                      }}>
                        {claim.status || 'Pending'}
                      </span>
                    </td>

                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                        <button
                          type="button"
                          onClick={() => setSelectedClaim(claim)}
                          style={{
                            padding: '0.35rem 0.65rem',
                            borderRadius: '6px',
                            border: '1px solid var(--border-main)',
                            backgroundColor: 'var(--bg-page)',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          Review
                        </button>

                        {claim.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(claim._id, 'approved')}
                            title="Approve Claim"
                            style={{
                              padding: '0.35rem 0.6rem',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: '#15803d',
                              color: '#fff',
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              cursor: 'pointer'
                            }}
                          >
                            Approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Claim Detail / Review Modal */}
      {selectedClaim && (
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
            maxWidth: '620px',
            backgroundColor: 'var(--bg-card)',
            borderRadius: '16px',
            border: '1px solid var(--border-main)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
            padding: '2rem',
            position: 'relative'
          }}>
            <button
              onClick={() => setSelectedClaim(null)}
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, margin: '0 0 0.5rem', color: 'var(--text-primary)' }}>
              Claim Verification Review
            </h2>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'monospace', display: 'block', marginBottom: '1.25rem' }}>
              Claim ID: {selectedClaim._id} • Status: {selectedClaim.status}
            </span>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.5rem' }}>
              <div style={{ backgroundColor: 'var(--bg-page)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-main)' }}>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>CLAIMED ITEM</span>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {selectedClaim.itemId?.title || 'Item listing'}
                </span>
              </div>

              <div style={{ backgroundColor: 'var(--bg-page)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-main)' }}>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>CLAIMANT DETAILS</span>
                <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {selectedClaim.claimantId?.name} ({selectedClaim.claimantId?.email})
                </span>
                {selectedClaim.claimantId?.phone && (
                  <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Phone: {selectedClaim.claimantId.phone}
                  </span>
                )}
              </div>

              <div style={{ backgroundColor: 'var(--bg-page)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-main)' }}>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>STATEMENT OF OWNERSHIP / EVIDENCE</span>
                <p style={{ margin: '0.35rem 0 0', fontSize: '0.86rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {selectedClaim.reason || (Array.isArray(selectedClaim.evidence) ? selectedClaim.evidence.join(', ') : selectedClaim.evidence)}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                type="button"
                onClick={() => handleUpdateStatus(selectedClaim._id, 'rejected')}
                style={{
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid #fee2e2',
                  backgroundColor: '#fef2f2',
                  color: '#b91c1c',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Reject Claim
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus(selectedClaim._id, 'under_review')}
                style={{
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-main)',
                  backgroundColor: 'var(--bg-page)',
                  color: 'var(--text-primary)',
                  fontWeight: 600,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Mark Under Review
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus(selectedClaim._id, 'approved')}
                style={{
                  padding: '0.6rem 1.25rem',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: 'var(--forest-green)',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '0.84rem',
                  cursor: 'pointer'
                }}
              >
                Approve & Return Item
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
