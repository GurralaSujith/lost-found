import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  GitCompare, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  MapPin, 
  Calendar, 
  ShieldCheck,
  Zap,
  ArrowUpRight
} from 'lucide-react';
import { fetchMatches, updateMatchStatus, recalculateMatches } from '../services/api';

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [notification, setNotification] = useState('');

  const loadMatches = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await fetchMatches(params);
      if (res.success) {
        setMatches(res.matches);
      }
    } catch (err) {
      console.error('Error loading matches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, [statusFilter]);

  const handleUpdateStatus = async (matchId, newStatus) => {
    try {
      const res = await updateMatchStatus(matchId, newStatus);
      if (res.success) {
        setMatches(prev => prev.map(m => m._id === matchId ? res.match : m));
        setNotification(`Match marked as ${newStatus.toUpperCase()}`);
        setTimeout(() => setNotification(''), 3000);
      }
    } catch (err) {
      console.error('Failed to update match status:', err);
    }
  };

  const handleRunRecalculation = async () => {
    try {
      setRecalculating(true);
      const res = await recalculateMatches();
      if (res.success) {
        setNotification(res.message);
        loadMatches();
        setTimeout(() => setNotification(''), 4000);
      }
    } catch (err) {
      console.error('Error running engine:', err);
    } finally {
      setRecalculating(false);
    }
  };

  return (
    <div style={{ maxWidth: '1240px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--amber-bg)', color: 'var(--amber-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            <Sparkles size={12} />
            <span>AI CORRELATION ENGINE</span>
          </div>
          <h1 style={{ fontSize: '2.2rem', lineHeight: 1.15 }}>Recovery Matches</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: '0.2rem' }}>
            Correlated Lost & Found items paired by category taxonomy, visual traits, timestamps, and campus location proximity.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={handleRunRecalculation}
            disabled={recalculating}
            className="btn-primary"
            style={{ padding: '0.55rem 1.1rem', fontSize: '0.85rem' }}
          >
            <Zap size={15} />
            <span>{recalculating ? 'Analyzing Registry...' : 'Run Correlation Sweep'}</span>
          </button>
        </div>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div style={{
          backgroundColor: 'var(--sage-accent)',
          color: 'var(--sage-text)',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          fontWeight: 600,
          fontSize: '0.86rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <CheckCircle2 size={16} />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['all', 'potential', 'verified', 'dismissed'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`scope-pill ${statusFilter === status ? 'active' : 'inactive'}`}
            style={{ textTransform: 'capitalize' }}
          >
            {status} ({matches.filter(m => status === 'all' || m.status === status).length})
          </button>
        ))}
      </div>

      {/* Matches Stream */}
      {loading ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
          <p>Querying matching records from MongoDB Atlas...</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-secondary)' }}>
          <GitCompare size={42} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>No matches found</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            There are currently no active correlations in this status. Click "Run Correlation Sweep" to re-evaluate all items.
          </p>
          <button onClick={handleRunRecalculation} className="btn-secondary">
            Run Correlation Engine
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          {matches.map((match) => {
            const lost = match.lostItemId;
            const found = match.foundItemId;
            if (!lost || !found) return null;

            return (
              <div 
                key={match._id}
                className="reclaim-card"
                style={{
                  padding: '1.5rem',
                  border: match.status === 'verified' ? '1.5px solid var(--forest-green)' : '1px solid var(--border-card)',
                  backgroundColor: match.status === 'dismissed' ? '#faf9f6' : 'var(--bg-card)'
                }}
              >
                {/* Top Status Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span className="label-caps">Pairing ID #{match._id.slice(-6).toUpperCase()}</span>
                    <span style={{
                      backgroundColor: match.status === 'verified' ? '#ecfdf5' : match.status === 'dismissed' ? '#f3f4f6' : 'var(--amber-bg)',
                      color: match.status === 'verified' ? '#047857' : match.status === 'dismissed' ? '#6b7280' : 'var(--amber-text)',
                      border: '1px solid var(--border-card)',
                      borderRadius: '9999px',
                      padding: '0.15rem 0.6rem',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      textTransform: 'uppercase'
                    }}>
                      {match.status}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {match.status !== 'verified' && (
                      <button
                        onClick={() => handleUpdateStatus(match._id, 'verified')}
                        className="btn-secondary"
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', color: 'var(--found-text)' }}
                      >
                        <CheckCircle2 size={14} />
                        <span>Verify Match</span>
                      </button>
                    )}
                    {match.status !== 'dismissed' && (
                      <button
                        onClick={() => handleUpdateStatus(match._id, 'dismissed')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          fontSize: '0.78rem',
                          cursor: 'pointer',
                          padding: '0.35rem 0.5rem'
                        }}
                      >
                        Dismiss
                      </button>
                    )}
                  </div>
                </div>

                {/* The Visual Connection Between The Two Items */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr auto 1fr',
                  gap: '1.5rem',
                  alignItems: 'center'
                }}>
                  {/* LOST ITEM SIDE */}
                  <div style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: '12px',
                    padding: '1.1rem',
                    border: '1px solid var(--border-card)',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center'
                  }}>
                    <img
                      src={lost.imageUrl}
                      alt={lost.title}
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        flexShrink: 0
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span className="badge-lost" style={{ marginBottom: '0.35rem' }}>
                        LOST REPORT
                      </span>
                      <h3 style={{ fontSize: '1.05rem', lineHeight: 1.25, marginBottom: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <Link to={`/items/${lost._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                          {lost.title}
                        </Link>
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                        <MapPin size={12} />
                        <span>{lost.locationId?.name}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Reporter: {lost.reportedBy?.name || 'Campus Student'}
                      </div>
                    </div>
                  </div>

                  {/* CENTER CONNECTOR & SCORE PILL */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '0 0.5rem',
                    textAlign: 'center'
                  }}>
                    <div style={{
                      width: '70px',
                      height: '70px',
                      borderRadius: '50%',
                      backgroundColor: 'var(--forest-green)',
                      color: '#ffffff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(15, 45, 30, 0.25)',
                      marginBottom: '0.4rem'
                    }}>
                      <span style={{ fontSize: '1.25rem', fontWeight: 800, lineHeight: 1 }}>
                        {match.matchScore}%
                      </span>
                      <span style={{ fontSize: '0.62rem', letterSpacing: '0.05em', textTransform: 'uppercase', opacity: 0.9 }}>
                        Score
                      </span>
                    </div>

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.2rem',
                      color: 'var(--text-muted)',
                      fontSize: '0.72rem',
                      fontWeight: 600
                    }}>
                      <span>LOST</span>
                      <span>↔</span>
                      <span>FOUND</span>
                    </div>
                  </div>

                  {/* FOUND ITEM SIDE */}
                  <div style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderRadius: '12px',
                    padding: '1.1rem',
                    border: '1px solid var(--border-card)',
                    display: 'flex',
                    gap: '1rem',
                    alignItems: 'center'
                  }}>
                    <img
                      src={found.imageUrl}
                      alt={found.title}
                      style={{
                        width: '90px',
                        height: '90px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        flexShrink: 0
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <span className="badge-found" style={{ marginBottom: '0.35rem' }}>
                        FOUND IN CUSTODY
                      </span>
                      <h3 style={{ fontSize: '1.05rem', lineHeight: 1.25, marginBottom: '0.3rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        <Link to={`/items/${found._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                          {found.title}
                        </Link>
                      </h3>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                        <MapPin size={12} />
                        <span>{found.locationId?.name}</span>
                      </div>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                        Custody: {found.reportedBy?.name || 'Security Counter'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Match Reasons Callouts */}
                <div style={{
                  marginTop: '1.25rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}>
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    {match.reasons?.map((reason, idx) => (
                      <span 
                        key={idx}
                        style={{
                          fontSize: '0.78rem',
                          color: 'var(--forest-green)',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          backgroundColor: 'var(--sage-accent)',
                          padding: '0.2rem 0.6rem',
                          borderRadius: '6px'
                        }}
                      >
                        ✓ {reason}
                      </span>
                    ))}
                  </div>

                  <Link
                    to={`/items/${found._id}`}
                    style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--forest-green)',
                      textDecoration: 'none',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    Initiate Recovery Claim <ArrowUpRight size={14} />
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
