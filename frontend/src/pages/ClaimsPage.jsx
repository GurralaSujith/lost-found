import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileCheck2, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  ArrowUpRight, 
  RefreshCw,
  User,
  Calendar,
  Layers,
  MessageSquare
} from 'lucide-react';
import { fetchClaims, updateClaimStatus } from '../services/api';

export default function ClaimsPage() {
  const [claims, setClaims] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [reviewingClaimId, setReviewingClaimId] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const loadClaims = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await fetchClaims(params);
      if (res.success) {
        setClaims(res.claims);
      }
    } catch (err) {
      console.error('Error fetching claims:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadClaims();
  }, [statusFilter]);

  const handleStatusChange = async (claimId, newStatus) => {
    try {
      const res = await updateClaimStatus(claimId, {
        status: newStatus,
        reviewNotes: reviewNotes || undefined,
        reviewedBy: '670011223344556677889904' // Officer Aisha
      });

      if (res.success) {
        setClaims(prev => prev.map(c => c._id === claimId ? res.claim : c));
        setReviewingClaimId(null);
        setReviewNotes('');
      }
    } catch (err) {
      console.error('Failed to update claim:', err);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return <span className="badge-found">APPROVED FOR DISPATCH</span>;
      case 'returned':
        return <span className="badge-returned">RECOVERED & RETURNED</span>;
      case 'under_review':
        return <span className="badge-claimed">UNDER SECURITY REVIEW</span>;
      case 'rejected':
        return <span className="badge-lost">REJECTED / UNVERIFIED</span>;
      default:
        return <span className="badge-claimed">PENDING VERIFICATION</span>;
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Title */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', lineHeight: 1.15 }}>Claims & Custody Transfers</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
            Administrative tracking of student ownership petitions, identity proof, and custody handovers.
          </p>
        </div>

        <button
          onClick={loadClaims}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            background: 'none',
            border: '1px solid var(--border-card)',
            borderRadius: '8px',
            padding: '0.4rem 0.85rem',
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            backgroundColor: 'var(--bg-card)'
          }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Claims</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
        {['all', 'pending', 'under_review', 'approved', 'returned', 'rejected'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`scope-pill ${statusFilter === st ? 'active' : 'inactive'}`}
            style={{ textTransform: 'capitalize' }}
          >
            {st.replace('_', ' ')} ({claims.filter(c => st === 'all' || c.status === st).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
          <p>Loading claims ledger from MongoDB Atlas...</p>
        </div>
      ) : claims.length === 0 ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-secondary)' }}>
          <Layers size={40} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>No claims in this queue</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>All claims for this state are accounted for.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {claims.map((claim) => {
            const item = claim.itemId;
            const claimant = claim.claimantId;
            if (!item) return null;

            return (
              <div 
                key={claim._id}
                className="reclaim-card"
                style={{
                  padding: '1.4rem 1.6rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.1rem'
                }}
              >
                {/* Header row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span className="label-caps">CLAIM #{claim._id.slice(-6).toUpperCase()}</span>
                    {getStatusBadge(claim.status)}
                  </div>

                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Filed on {new Date(claim.dateClaimed || claim.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                {/* Main Content Details */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '1.5rem',
                  alignItems: 'start'
                }}>
                  {/* Left: Item Context */}
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      style={{
                        width: '76px',
                        height: '76px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        backgroundColor: 'var(--bg-subtle)'
                      }}
                    />
                    <div>
                      <div className="label-caps">{item.categoryId?.name}</div>
                      <h3 style={{ fontSize: '1.05rem', lineHeight: 1.25, margin: '0.2rem 0' }}>
                        <Link to={`/items/${item._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                          {item.title}
                        </Link>
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        Location: {item.locationId?.name}
                      </div>
                    </div>
                  </div>

                  {/* Middle: Claimant info */}
                  <div style={{ backgroundColor: 'var(--bg-subtle)', padding: '0.9rem 1.1rem', borderRadius: '10px' }}>
                    <span className="label-caps" style={{ display: 'block', marginBottom: '0.3rem' }}>
                      Petitioner Identity
                    </span>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                      {claimant?.name || 'Verified Student'}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {claimant?.studentId ? `ID: ${claimant.studentId}` : claimant?.email}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                      {claimant?.department || 'Campus Department'}
                    </div>
                  </div>

                  {/* Right: Evidence Summary */}
                  <div>
                    <span className="label-caps" style={{ display: 'block', marginBottom: '0.3rem' }}>
                      Submitted Proof of Ownership
                    </span>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.45, fontStyle: 'italic' }}>
                      "{claim.evidence}"
                    </p>
                    {claim.proofImageUrl && (
                      <a 
                        href={claim.proofImageUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        style={{ fontSize: '0.76rem', color: 'var(--forest-green)', fontWeight: 600, display: 'inline-block', marginTop: '0.35rem' }}
                      >
                        View Verification Document ↗
                      </a>
                    )}
                  </div>
                </div>

                {/* Review Notes Callout if exists */}
                {claim.reviewNotes && (
                  <div style={{
                    backgroundColor: 'var(--amber-bg)',
                    border: '1px solid var(--amber-border)',
                    borderRadius: '8px',
                    padding: '0.65rem 0.95rem',
                    fontSize: '0.82rem',
                    color: 'var(--amber-text)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <MessageSquare size={14} />
                    <span><strong>Review Notes:</strong> {claim.reviewNotes}</span>
                  </div>
                )}

                {/* Review Controls (Staff/Admin Action Drawer) */}
                <div style={{
                  paddingTop: '0.85rem',
                  borderTop: '1px solid var(--border-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {claim.status === 'pending' && (
                      <button
                        onClick={() => handleStatusChange(claim._id, 'under_review')}
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }}
                      >
                        Start Review
                      </button>
                    )}
                    {claim.status !== 'approved' && claim.status !== 'returned' && (
                      <button
                        onClick={() => handleStatusChange(claim._id, 'approved')}
                        className="btn-primary"
                        style={{ padding: '0.35rem 0.85rem', fontSize: '0.78rem' }}
                      >
                        <CheckCircle2 size={13} />
                        <span>Approve Claim</span>
                      </button>
                    )}
                    {claim.status === 'approved' && (
                      <button
                        onClick={() => handleStatusChange(claim._id, 'returned')}
                        className="btn-primary"
                        style={{ padding: '0.35rem 0.85rem', fontSize: '0.78rem', backgroundColor: '#0e7490' }}
                      >
                        <CheckCircle2 size={13} />
                        <span>Mark Handed Over to Student</span>
                      </button>
                    )}
                    {claim.status !== 'rejected' && claim.status !== 'returned' && (
                      <button
                        onClick={() => handleStatusChange(claim._id, 'rejected')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--lost-text)',
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                          padding: '0.35rem 0.5rem'
                        }}
                      >
                        Decline Claim
                      </button>
                    )}
                  </div>

                  <Link
                    to={`/items/${item._id}`}
                    style={{
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.2rem'
                    }}
                  >
                    Examine Case Profile <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
