import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, 
  PlusCircle, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  ArrowUpRight, 
  Tag, 
  Sparkles, 
  PackageOpen, 
  CheckCircle2, 
  Layers, 
  AlertCircle,
  FileSearch,
  RefreshCw,
  Compass
} from 'lucide-react';
import { fetchItemStats, fetchFeaturedItems, fetchItems } from '../services/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [featuredData, setFeaturedData] = useState({ featured: null, secondary: [] });
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [statsRes, featuredRes] = await Promise.all([
        fetchItemStats(),
        fetchFeaturedItems()
      ]);

      if (statsRes.success) {
        setStats(statsRes.stats);
      }
      if (featuredRes.success) {
        setFeaturedData({
          featured: featuredRes.featured,
          secondary: featuredRes.secondary || []
        });
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
      setError('Unable to synchronize live database records. Please check API server connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/items?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/items');
    }
  };

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.75rem 1.5rem 3rem' }}>
      {/* Editorial Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '0.5rem' }}>
          <h1 style={{ fontSize: '2.5rem', lineHeight: 1.1, color: 'var(--text-primary)' }}>
            Find what matters.
          </h1>
          <button
            onClick={loadData}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'none',
              border: '1px solid var(--border-card)',
              borderRadius: '8px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              backgroundColor: 'var(--bg-card)'
            }}
            title="Refresh database records"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Sync Live DB</span>
          </button>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '680px', lineHeight: 1.45 }}>
          Track lost items, discover possible matches, and help return belongings to their owners across all university facilities.
        </p>

        {/* Intelligent Search Bar & Quick Actions */}
        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <form 
            onSubmit={handleSearchSubmit}
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#ffffff',
              border: '1.5px solid var(--border-card)',
              borderRadius: '12px',
              padding: '0.4rem 0.5rem 0.4rem 1.1rem',
              boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
              maxWidth: '820px'
            }}
          >
            <Search size={20} color="var(--text-muted)" style={{ marginRight: '0.75rem', flexShrink: 0 }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items, categories, locations (e.g. Dell XPS, Library, Keys)..."
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: '0.96rem',
                backgroundColor: 'transparent',
                color: 'var(--text-primary)'
              }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '0.55rem 1.25rem', borderRadius: '9px' }}>
              Search
            </button>
          </form>

          {/* Quick Action Buttons */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="label-caps" style={{ marginRight: '0.25rem' }}>Quick Actions:</span>
            <Link 
              to="/report?type=lost" 
              className="btn-secondary"
              style={{ 
                borderColor: 'var(--lost-border)', 
                backgroundColor: 'var(--lost-bg)',
                color: 'var(--lost-text)',
                padding: '0.4rem 0.9rem',
                fontSize: '0.82rem'
              }}
            >
              <PlusCircle size={15} color="var(--lost-text)" />
              <span>Report Lost Item</span>
            </Link>
            <Link 
              to="/report?type=found" 
              className="btn-secondary"
              style={{ 
                borderColor: 'var(--found-border)', 
                backgroundColor: 'var(--found-bg)',
                color: 'var(--found-text)',
                padding: '0.4rem 0.9rem',
                fontSize: '0.82rem'
              }}
            >
              <CheckCircle2 size={15} color="var(--found-text)" />
              <span>Report Found Item</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Error Banner if API fails */}
      {error && (
        <div style={{
          backgroundColor: 'var(--lost-bg)',
          border: '1px solid var(--lost-border)',
          color: 'var(--lost-text)',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <AlertCircle size={20} />
          <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {/* Real MongoDB Stat Cards (Screenshot inspired layout) */}
      <div style={{ marginBottom: '2.5rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem'
        }}>
          {/* Card 1: Total Lost */}
          <div className="stat-card">
            <div>
              <div className="stat-header">
                <span className="label-caps">Total Lost Items</span>
                <PackageOpen size={16} color="var(--text-muted)" />
              </div>
              <div className="stat-value" style={{ color: 'var(--lost-text)' }}>
                {loading ? '—' : stats?.totalLost ?? 0}
              </div>
            </div>
            <div className="stat-sub">Reported by campus members</div>
          </div>

          {/* Card 2: Total Found */}
          <div className="stat-card">
            <div>
              <div className="stat-header">
                <span className="label-caps">Total Found Items</span>
                <CheckCircle2 size={16} color="var(--text-muted)" />
              </div>
              <div className="stat-value" style={{ color: 'var(--found-text)' }}>
                {loading ? '—' : stats?.totalFound ?? 0}
              </div>
            </div>
            <div className="stat-sub">Turned in to recovery desks</div>
          </div>

          {/* Card 3: Active Reports */}
          <div className="stat-card">
            <div>
              <div className="stat-header">
                <span className="label-caps">Active Reports</span>
                <Compass size={16} color="var(--text-muted)" />
              </div>
              <div className="stat-value">
                {loading ? '—' : stats?.activeReports ?? 0}
              </div>
            </div>
            <div className="stat-sub">Currently under investigation</div>
          </div>

          {/* Card 4: Possible Matches */}
          <div className="stat-card">
            <div>
              <div className="stat-header">
                <span className="label-caps">Possible Matches</span>
                <Sparkles size={16} color="var(--amber-text)" />
              </div>
              <div className="stat-value" style={{ color: 'var(--amber-text)' }}>
                {loading ? '—' : stats?.possibleMatches ?? 0}
              </div>
            </div>
            <div className="stat-sub">AI correlation engine score &ge; 60%</div>
          </div>

          {/* Card 5: Pending Claims */}
          <div className="stat-card">
            <div>
              <div className="stat-header">
                <span className="label-caps">Pending Claims</span>
                <Layers size={16} color="var(--text-muted)" />
              </div>
              <div className="stat-value">
                {loading ? '—' : stats?.pendingClaims ?? 0}
              </div>
            </div>
            <div className="stat-sub">Awaiting verification proof</div>
          </div>

          {/* Card 6: Recovered Items */}
          <div className="stat-card">
            <div>
              <div className="stat-header">
                <span className="label-caps">Recovered Items</span>
                <CheckCircle2 size={16} color="var(--text-muted)" />
              </div>
              <div className="stat-value">
                {loading ? '—' : stats?.recoveredItems ?? 0}
              </div>
            </div>
            <div className="stat-sub">Successfully reunited owners</div>
          </div>
        </div>
      </div>

      {/* RECENTLY REPORTED: Mixed Editorial Layout */}
      <section style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', lineHeight: 1.2 }}>Recently Reported</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Real-time dispatches from students, faculty, and library checkpoints
            </p>
          </div>
          <Link 
            to="/items"
            style={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--forest-green)',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem'
            }}
          >
            Explore all reports <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="reclaim-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
            <p>Loading campus recovery dispatches from MongoDB Atlas...</p>
          </div>
        ) : !featuredData.featured ? (
          <div className="reclaim-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <FileSearch size={36} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
            <h3>No reports published yet</h3>
            <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Be the first to file a lost or found report on campus.</p>
          </div>
        ) : (
          <div className="editorial-grid">
            {/* Large Featured Item (Left) */}
            <div 
              className="reclaim-card"
              style={{
                padding: '0',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '100%'
              }}
            >
              <div style={{ position: 'relative', width: '100%', height: '320px', backgroundColor: 'var(--bg-subtle)' }}>
                <img
                  src={featuredData.featured.imageUrl}
                  alt={featuredData.featured.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '0.5rem' }}>
                  <span className={featuredData.featured.type === 'lost' ? 'badge-lost' : 'badge-found'}>
                    {featuredData.featured.type === 'lost' ? 'LOST' : 'FOUND'}
                  </span>
                  <span className={`badge-${featuredData.featured.status}`}>
                    {featuredData.featured.status}
                  </span>
                </div>

                {featuredData.featured.estimatedValue > 0 && (
                  <div style={{
                    position: 'absolute',
                    bottom: '14px',
                    right: '14px',
                    backgroundColor: 'rgba(25, 28, 29, 0.85)',
                    color: '#ffffff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '0.25rem 0.65rem',
                    borderRadius: '6px',
                    backdropFilter: 'blur(4px)'
                  }}>
                    Est. Value: ${featuredData.featured.estimatedValue}
                  </div>
                )}
              </div>

              <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem' }}>
                  <span className="label-caps">{featuredData.featured.categoryId?.name || 'Category'}</span>
                  <span style={{ color: 'var(--text-muted)' }}>•</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(featuredData.featured.dateReported).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.45rem', lineHeight: 1.25, marginBottom: '0.65rem' }}>
                  <Link to={`/items/${featuredData.featured._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                    {featuredData.featured.title}
                  </Link>
                </h3>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.25rem', flex: 1 }}>
                  {featuredData.featured.description}
                </p>

                <div style={{
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--border-card)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.75rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <MapPin size={15} color="var(--forest-green)" />
                    <span>{featuredData.featured.locationId?.name}</span>
                  </div>

                  <Link 
                    to={`/items/${featuredData.featured._id}`} 
                    className="btn-primary"
                    style={{ padding: '0.45rem 1rem', fontSize: '0.84rem' }}
                  >
                    <span>Investigate Profile</span>
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Stacked Recent Items (Right) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {featuredData.secondary.map((item) => (
                <div 
                  key={item._id}
                  className="reclaim-card"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '0.85rem 1rem'
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    style={{
                      width: '74px',
                      height: '74px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                      flexShrink: 0,
                      backgroundColor: 'var(--bg-subtle)'
                    }}
                  />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.2rem' }}>
                      <span className={item.type === 'lost' ? 'badge-lost' : 'badge-found'} style={{ padding: '0.15rem 0.45rem', fontSize: '0.65rem' }}>
                        {item.type.toUpperCase()}
                      </span>
                      <span className="label-caps" style={{ fontSize: '0.68rem' }}>
                        {item.categoryId?.name}
                      </span>
                    </div>

                    <h4 style={{
                      fontSize: '0.95rem',
                      lineHeight: 1.25,
                      marginBottom: '0.25rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      <Link to={`/items/${item._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
                        {item.title}
                      </Link>
                    </h4>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      <MapPin size={12} />
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.locationId?.name}
                      </span>
                      <span>•</span>
                      <span>{new Date(item.dateReported).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                    </div>
                  </div>

                  <Link
                    to={`/items/${item._id}`}
                    style={{
                      color: 'var(--text-secondary)',
                      padding: '0.4rem',
                      borderRadius: '6px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    title="View item"
                  >
                    <ArrowRight size={17} />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
