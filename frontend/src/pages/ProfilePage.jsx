import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  GraduationCap, 
  Building, 
  PackageOpen, 
  FileCheck2, 
  CheckCircle2, 
  Layers,
  ArrowRight,
  RefreshCw,
  MapPin,
  Clock
} from 'lucide-react';
import { fetchUserActivity } from '../services/api';

export default function ProfilePage() {
  const [activity, setActivity] = useState(null);
  const [activeTab, setActiveTab] = useState('reported'); // 'reported' | 'claims'
  const [loading, setLoading] = useState(true);

  // Default active user is Sujith Gurrala
  const currentUserId = '670011223344556677889901';

  const loadUserData = async () => {
    try {
      setLoading(true);
      const res = await fetchUserActivity(currentUserId);
      if (res.success) {
        setActivity(res);
      }
    } catch (err) {
      console.error('Failed to load user profile activity:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserData();
  }, []);

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Header Profile Identity Card */}
      <div className="reclaim-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.75rem',
          flexWrap: 'wrap'
        }}>
          {/* Avatar */}
          <div style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            backgroundColor: 'var(--forest-green)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            fontFamily: 'var(--font-serif)',
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(15, 45, 30, 0.25)',
            flexShrink: 0
          }}>
            SG
          </div>

          {/* User Details */}
          <div style={{ flex: 1, minWidth: '240px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.25rem' }}>
              <span className="badge-found">VERIFIED CAMPUS MEMBER</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {activity?.user?.studentId || 'STU-2024-8841'}
              </span>
            </div>

            <h1 style={{ fontSize: '2rem', lineHeight: 1.15, marginBottom: '0.4rem' }}>
              {activity?.user?.name || 'Sujith Gurrala'}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', flexWrap: 'wrap', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Building size={14} color="var(--forest-green)" />
                <span>{activity?.user?.department || 'Computer Science & Engineering'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Mail size={14} />
                <span>{activity?.user?.email || 'sujith.gurrala@campus.edu'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Phone size={14} />
                <span>{activity?.user?.phone || '+1 (555) 349-8120'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Real Stats Grid from MongoDB */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          marginTop: '1.75rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-card)'
        }}>
          <div>
            <span className="label-caps">Reported Items</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {activity?.stats?.totalReported ?? 0}
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Registered cases</span>
          </div>

          <div>
            <span className="label-caps">Petitions & Claims</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {activity?.stats?.totalClaimed ?? 0}
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Ownership filings</span>
          </div>

          <div>
            <span className="label-caps">Successful Recoveries</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--found-text)' }}>
              {activity?.stats?.recoveries ?? 0}
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Reunited belongings</span>
          </div>

          <div>
            <span className="label-caps">Pending Reviews</span>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--amber-text)' }}>
              {activity?.stats?.pendingClaims ?? 0}
            </div>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>In review queue</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('reported')}
          className={`scope-pill ${activeTab === 'reported' ? 'active' : 'inactive'}`}
          style={{ padding: '0.45rem 1.15rem' }}
        >
          My Reported Items ({activity?.reportedItems?.length || 0})
        </button>
        <button
          onClick={() => setActiveTab('claims')}
          className={`scope-pill ${activeTab === 'claims' ? 'active' : 'inactive'}`}
          style={{ padding: '0.45rem 1.15rem' }}
        >
          My Claims & Filings ({activity?.claims?.length || 0})
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={26} className="animate-spin" style={{ margin: '0 auto 0.5rem' }} />
          <p>Querying profile records from MongoDB Atlas...</p>
        </div>
      ) : activeTab === 'reported' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {activity?.reportedItems?.length === 0 ? (
            <div className="reclaim-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>You haven't reported any items yet.</p>
              <Link to="/report" className="btn-primary" style={{ marginTop: '0.75rem' }}>
                Report an Item Now
              </Link>
            </div>
          ) : (
            activity?.reportedItems?.map((item) => (
              <div
                key={item._id}
                className="reclaim-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  padding: '1rem 1.25rem'
                }}
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    flexShrink: 0
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                    <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'}>
                      {item.type.toUpperCase()}
                    </span>
                    <span className={`badge-${item.status}`}>
                      {item.status}
                    </span>
                    <span className="label-caps">{item.categoryId?.name}</span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', lineHeight: 1.2, margin: '0.2rem 0' }}>
                    <Link to={`/items/${item._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                      {item.title}
                    </Link>
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <MapPin size={12} />
                    <span>{item.locationId?.name}</span>
                    <span>•</span>
                    <span>{new Date(item.dateReported).toLocaleDateString()}</span>
                  </div>
                </div>

                <Link
                  to={`/items/${item._id}`}
                  className="btn-secondary"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                >
                  <span>View Case</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            ))
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {activity?.claims?.length === 0 ? (
            <div className="reclaim-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <p>No claims submitted under this student account.</p>
            </div>
          ) : (
            activity?.claims?.map((claim) => (
              <div
                key={claim._id}
                className="reclaim-card"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1.25rem',
                  padding: '1rem 1.25rem'
                }}
              >
                <img
                  src={claim.itemId?.imageUrl}
                  alt={claim.itemId?.title}
                  style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    flexShrink: 0
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                    <span className="label-caps">CLAIM #{claim._id.slice(-6).toUpperCase()}</span>
                    <span className={`badge-${claim.status}`}>
                      {claim.status}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.05rem', lineHeight: 1.2, margin: '0.2rem 0' }}>
                    Claimed: {claim.itemId?.title}
                  </h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                    Evidence: "{claim.evidence}"
                  </p>
                </div>

                <Link
                  to="/claims"
                  className="btn-secondary"
                  style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
                >
                  <span>Track Status</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
