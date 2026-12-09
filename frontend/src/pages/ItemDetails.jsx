import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Calendar, 
  User, 
  Tag, 
  DollarSign, 
  ShieldCheck, 
  AlertTriangle, 
  ArrowLeft, 
  CheckCircle2, 
  GitCompare, 
  Share2, 
  RefreshCw,
  Sparkles,
  Phone,
  Mail,
  Building
} from 'lucide-react';
import { fetchItemById } from '../services/api';
import ItemImage from '../components/ItemImage';
import ClaimModal from '../components/ClaimModal';
import ReportDisputeModal from '../components/ReportDisputeModal';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [item, setItem] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals
  const [isClaimOpen, setIsClaimOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);

  const loadItem = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchItemById(id);
      if (res.success) {
        setItem(res.item);
        setMatches(res.matches || []);
      } else {
        setError(res.message || 'Item record could not be located.');
      }
    } catch (err) {
      console.error('Error fetching item details:', err);
      setError('Item profile not found in campus database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItem();
  }, [id]);

  if (loading) {
    return (
      <div style={{ maxWidth: '1000px', margin: '4rem auto', textAlign: 'center', color: 'var(--text-muted)' }}>
        <RefreshCw size={32} className="animate-spin" style={{ margin: '0 auto 1rem' }} />
        <p>Loading investigation profile from MongoDB Atlas...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div style={{ maxWidth: '700px', margin: '4rem auto', padding: '2rem', textAlign: 'center' }}>
        <div className="reclaim-card">
          <AlertTriangle size={40} color="var(--lost-text)" style={{ margin: '0 auto 1rem' }} />
          <h2>Recovery Record Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '0.5rem 0 1.5rem' }}>
            {error || 'This report may have been archived or removed by administrators.'}
          </p>
          <Link to="/items" className="btn-primary">
            Back to Item Catalog
          </Link>
        </div>
      </div>
    );
  }

  const isLost = item.type === 'lost';

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Back button & top breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.85rem',
            fontWeight: 600
          }}
        >
          <ArrowLeft size={16} />
          <span>Back to previous view</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            CASE #{item._id.slice(-6).toUpperCase()}
          </span>
        </div>
      </div>

      {/* Main Investigation Profile (Split Layout) */}
      <div className="reclaim-card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.25fr',
          gap: '2.5rem'
        }}>
          {/* Left Column: High-Res Item Imagery & Status Tag */}
          <div>
            <div style={{
              borderRadius: '12px',
              overflow: 'hidden',
              backgroundColor: 'var(--bg-subtle)',
              border: '1px solid var(--border-card)',
              position: 'relative',
              boxShadow: '0 4px 14px rgba(0,0,0,0.04)'
            }}>
              <div style={{ width: '100%', height: '420px' }}>
                <ItemImage
                  src={item.imageUrl}
                  alt={item.title}
                  iconSize={48}
                />
              </div>
              <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '0.4rem' }}>
                <span className={isLost ? 'badge-lost' : 'badge-found'} style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                  {isLost ? 'LOST ITEM' : 'FOUND ITEM'}
                </span>
                <span className={`badge-${item.status}`} style={{ fontSize: '0.8rem', padding: '0.3rem 0.75rem' }}>
                  {item.status}
                </span>
              </div>
            </div>

            {/* Estimated Value Callout */}
            {item.estimatedValue > 0 && (
              <div style={{
                marginTop: '1rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                border: '1px solid var(--border-card)'
              }}>
                <span className="label-caps">Estimated Valuation</span>
                <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--forest-green)' }}>
                  ${item.estimatedValue} USD
                </span>
              </div>
            )}
          </div>

          {/* Right Column: Case Information & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="label-caps" style={{ color: 'var(--text-muted)' }}>
                {item.categoryId?.name || 'General Item'}
              </span>
              <span>•</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Reported {new Date(item.dateReported).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <h1 style={{ fontSize: '2.1rem', lineHeight: 1.2, marginBottom: '1.25rem' }}>
              {item.title}
            </h1>

            {/* Structured Metadata Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '1rem',
              backgroundColor: 'var(--bg-subtle)',
              borderRadius: '10px',
              padding: '1.1rem 1.25rem',
              marginBottom: '1.5rem',
              border: '1px solid var(--border-card)'
            }}>
              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '0.2rem' }}>
                  Campus Location
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600, fontSize: '0.88rem' }}>
                  <MapPin size={14} color="var(--forest-green)" />
                  <span>{item.locationId?.name}</span>
                </div>
                {item.locationId?.floor && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.15rem' }}>
                    {item.locationId?.floor}
                  </span>
                )}
              </div>

              <div>
                <span className="label-caps" style={{ display: 'block', marginBottom: '0.2rem' }}>
                  Reported By
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <div style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--forest-green)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.65rem',
                    fontWeight: 700
                  }}>
                    {item.reportedBy?.name?.charAt(0) || 'U'}
                  </div>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                    {item.reportedBy?.name || 'Campus Student'}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.15rem' }}>
                  {item.reportedBy?.department || 'University Member'}
                </span>
              </div>

              {item.color && (
                <div>
                  <span className="label-caps" style={{ display: 'block', marginBottom: '0.2rem' }}>
                    Color
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.color}</span>
                </div>
              )}

              {item.brand && (
                <div>
                  <span className="label-caps" style={{ display: 'block', marginBottom: '0.2rem' }}>
                    Brand / Manufacturer
                  </span>
                  <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{item.brand}</span>
                </div>
              )}
            </div>

            {/* Description */}
            <div style={{ marginBottom: '1.5rem', flex: 1 }}>
              <span className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Item Description & Distinctive Markers
              </span>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6, fontSize: '0.94rem' }}>
                {item.description}
              </p>
            </div>

            {/* Tags */}
            {item.tags && item.tags.length > 0 && (
              <div style={{ marginBottom: '1.75rem' }}>
                <span className="label-caps" style={{ display: 'block', marginBottom: '0.45rem' }}>
                  Indexed Tags
                </span>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {item.tags.map((tag, idx) => (
                    <span 
                      key={idx}
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        border: '1px solid var(--border-card)',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        fontSize: '0.76rem',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div style={{
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border-card)',
              display: 'flex',
              gap: '0.85rem',
              flexWrap: 'wrap',
              alignItems: 'center'
            }}>
              {isLost ? (
                <>
                  <Link 
                    to={`/report?type=found&title=${encodeURIComponent('Found: ' + item.title)}`}
                    className="btn-primary"
                    style={{ padding: '0.65rem 1.25rem' }}
                  >
                    <CheckCircle2 size={16} />
                    <span>I Found This Item</span>
                  </Link>
                  <button 
                    onClick={() => setIsClaimOpen(true)}
                    className="btn-secondary"
                    style={{ padding: '0.65rem 1.15rem' }}
                  >
                    <ShieldCheck size={16} color="var(--forest-green)" />
                    <span>Claim This Item</span>
                  </button>
                </>
              ) : (
                <>
                  <button 
                    onClick={() => setIsClaimOpen(true)}
                    className="btn-primary"
                    style={{ padding: '0.65rem 1.25rem' }}
                  >
                    <ShieldCheck size={16} />
                    <span>Claim This Item</span>
                  </button>
                  <Link 
                    to="/matches"
                    className="btn-secondary"
                    style={{ padding: '0.65rem 1.15rem' }}
                  >
                    <GitCompare size={16} />
                    <span>View System Matches</span>
                  </Link>
                </>
              )}

              <button
                onClick={() => setIsReportOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  marginLeft: 'auto',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.5rem'
                }}
              >
                <AlertTriangle size={14} />
                <span>Report Incorrect Info</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Related Matches Section */}
      <section>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
          <Sparkles size={20} color="var(--amber-text)" />
          <h2 style={{ fontSize: '1.45rem' }}>Potential System Matches</h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>
            ({matches.length} candidates calculated by matching algorithms)
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="reclaim-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <p>No high-confidence matches identified yet for this item.</p>
            <span style={{ fontSize: '0.8rem', marginTop: '0.25rem', display: 'block' }}>
              The system continuously evaluates incoming reports and will notify the owner when a match score exceeds 60%.
            </span>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
            {matches.map((m) => {
              const matchedCounterpart = m.lostItemId?._id === item._id ? m.foundItemId : m.lostItemId;
              if (!matchedCounterpart) return null;

              return (
                <div key={m._id} className="reclaim-card" style={{ padding: '1.25rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span className="label-caps">
                      Counterpart Report ({matchedCounterpart.type.toUpperCase()})
                    </span>
                    <span style={{
                      backgroundColor: 'var(--amber-bg)',
                      color: 'var(--amber-text)',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '9999px',
                      border: '1px solid var(--amber-border)'
                    }}>
                      {m.matchScore}% Match
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <ItemImage
                      src={matchedCounterpart.imageUrl}
                      alt={matchedCounterpart.title}
                      style={{ width: '60px', height: '60px', borderRadius: '8px' }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4 style={{ fontSize: '0.98rem', marginBottom: '0.2rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {matchedCounterpart.title}
                      </h4>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        Location: {matchedCounterpart.locationId?.name}
                      </div>
                    </div>
                  </div>

                  <div style={{ marginBottom: '1rem' }}>
                    {m.reasons?.map((reason, idx) => (
                      <div key={idx} style={{ fontSize: '0.76rem', color: 'var(--forest-green)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.2rem' }}>
                        <span>✓</span>
                        <span>{reason}</span>
                      </div>
                    ))}
                  </div>

                  <Link 
                    to={`/items/${matchedCounterpart._id}`}
                    className="btn-secondary"
                    style={{ width: '100%', justifyContent: 'center', fontSize: '0.82rem', padding: '0.45rem' }}
                  >
                    Compare Case File
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Claim Modal */}
      <ClaimModal
        isOpen={isClaimOpen}
        onClose={() => setIsClaimOpen(false)}
        item={item}
        onClaimSubmitted={() => loadItem()}
      />

      {/* Report Dispute Modal */}
      <ReportDisputeModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        item={item}
      />
    </div>
  );
}
