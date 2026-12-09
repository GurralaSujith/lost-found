import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useOutletContext } from 'react-router-dom';
import { 
  PlusCircle, 
  Upload, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Tag, 
  Camera, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Image as ImageIcon
} from 'lucide-react';
import { createItem, fetchCategories, fetchLocations } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SuccessModal from '../components/SuccessModal';
import ItemImage from '../components/ItemImage';

export default function ReportItem() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const outletContext = useOutletContext() || {};

  const initialType = searchParams.get('type') || 'lost';
  const initialTitle = searchParams.get('title') || '';

  // Form State
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [locationId, setLocationId] = useState('');
  const [dateReported, setDateReported] = useState(new Date().toISOString().split('T')[0]);
  const [color, setColor] = useState('');
  const [brand, setBrand] = useState('');
  const [tags, setTags] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');

  // Metadata
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaError, setMetaError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdItem, setCreatedItem] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setContactEmail(prev => prev || user.email || '');
      setContactPhone(prev => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    const loadMeta = async () => {
      try {
        setMetaLoading(true);
        setMetaError('');
        const [catRes, locRes] = await Promise.all([
          fetchCategories(),
          fetchLocations()
        ]);
        if (catRes.success) {
          const list = catRes.categories || [];
          setCategories(list);
          if (list.length > 0) setCategoryId(list[0]._id);
        }
        if (locRes.success) {
          const list = locRes.locations || [];
          setLocations(list);
          if (list.length > 0) setLocationId(list[0]._id);
        }
      } catch (err) {
        console.error('Error fetching categories/locations:', err);
        setMetaError('Unable to load categories and campus locations from the server.');
      } finally {
        setMetaLoading(false);
      }
    };
    loadMeta();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !categoryId || !locationId || !imageUrl.trim()) {
      setError('Please fill in all mandatory fields.');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const payload = {
        type,
        title: title.trim(),
        description: description.trim(),
        categoryId,
        locationId,
        reportedBy: user?._id || undefined,
        color: color.trim(),
        brand: brand.trim(),
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
        imageUrl: imageUrl.trim(),
        estimatedValue: Number(estimatedValue) || 0,
        contactEmail,
        contactPhone,
        dateReported
      };

      const res = await createItem(payload);
      if (res.success) {
        setCreatedItem(res.item);
        setShowSuccess(true);
        if (outletContext.onRefreshNotifications) {
          outletContext.onRefreshNotifications();
        }
      } else {
        setError(res.message || 'Failed to submit report.');
      }
    } catch (err) {
      console.error('Submission error:', err);
      setError(err.response?.data?.message || 'Server error occurred during report submission.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      {/* Page Title */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '2.3rem', lineHeight: 1.15 }}>Report an Item</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: '0.25rem' }}>
          File a verified case file for campus recovery and automated match correlation.
        </p>
      </div>

      {error && (
        <div style={{
          backgroundColor: 'var(--lost-bg)',
          color: 'var(--lost-text)',
          border: '1px solid var(--lost-border)',
          borderRadius: '10px',
          padding: '0.9rem 1.1rem',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.65rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* SECTION 1: Report Type Selection */}
        <div className="reclaim-card">
          <span className="label-caps" style={{ display: 'block', marginBottom: '0.75rem' }}>
            Section 1: Classification & Nature of Report
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
            {/* Lost Option */}
            <div
              onClick={() => setType('lost')}
              style={{
                border: type === 'lost' ? '2px solid var(--lost-text)' : '1px solid var(--border-card)',
                backgroundColor: type === 'lost' ? 'var(--lost-bg)' : 'var(--bg-page)',
                padding: '1.25rem',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: type === 'lost' ? 'var(--lost-text)' : 'var(--text-primary)' }}>
                  I Lost Something
                </span>
                <span className="badge-lost">LOST</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Report a personal belonging misplaced or forgotten on campus.
              </p>
            </div>

            {/* Found Option */}
            <div
              onClick={() => setType('found')}
              style={{
                border: type === 'found' ? '2px solid var(--found-text)' : '1px solid var(--border-card)',
                backgroundColor: type === 'found' ? 'var(--found-bg)' : 'var(--bg-page)',
                padding: '1.25rem',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontWeight: 800, fontSize: '1.1rem', color: type === 'found' ? 'var(--found-text)' : 'var(--text-primary)' }}>
                  I Found Something
                </span>
                <span className="badge-found">FOUND</span>
              </div>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Report an unattended item discovered in a classroom, library, or campus common.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 2: Item Overview & Locations */}
        <div className="reclaim-card">
          <span className="label-caps" style={{ display: 'block', marginBottom: '1rem' }}>
            Section 2: Item Specifics & Incident Location
          </span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Item Name / Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Dell XPS 15 Laptop with stickers, Brown Fossil Leather Wallet..."
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.92rem',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
              <div>
                <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                  Category *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  required
                  disabled={metaLoading || categories.length === 0}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-card)',
                    backgroundColor: 'var(--bg-page)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                >
                  {metaLoading && <option value="">Loading categories...</option>}
                  {!metaLoading && categories.length === 0 && (
                    <option value="">No categories available</option>
                  )}
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
                {metaError && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--lost-text)', marginTop: '0.25rem', display: 'block' }}>
                    {metaError}
                  </span>
                )}
              </div>

              <div>
                <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                  Campus Location *
                </label>
                <select
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  required
                  disabled={metaLoading || locations.length === 0}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-card)',
                    backgroundColor: 'var(--bg-page)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                >
                  {metaLoading && <option value="">Loading locations...</option>}
                  {!metaLoading && locations.length === 0 && (
                    <option value="">No campus locations available</option>
                  )}
                  {locations.map((loc) => (
                    <option key={loc._id} value={loc._id}>
                      {loc.building ? `${loc.name} (${loc.building})` : loc.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                  Date of Incident *
                </label>
                <input
                  type="date"
                  value={dateReported}
                  onChange={(e) => setDateReported(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    borderRadius: '8px',
                    border: '1px solid var(--border-card)',
                    backgroundColor: 'var(--bg-page)',
                    fontSize: '0.9rem',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Detailed Description & Distinguishing Characteristics *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include scratches, stickers, internal cards, case color, wallpapers, lock screen details, or specific pocket contents..."
                rows={4}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.9rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: Visual Characteristics & Valuation */}
        <div className="reclaim-card">
          <span className="label-caps" style={{ display: 'block', marginBottom: '1rem' }}>
            Section 3: Physical Traits & Valuation
          </span>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Color(s)
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="e.g. Matte Black, Cognac Brown"
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem'
                }}
              />
            </div>

            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Brand / Manufacturer
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. Apple, Dell, Fossil, Sony"
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem'
                }}
              />
            </div>

            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Estimated Value ($ USD)
              </label>
              <input
                type="number"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                placeholder="e.g. 250"
                min="0"
                style={{
                  width: '100%',
                  padding: '0.7rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem'
                }}
              />
            </div>
          </div>

          <div>
            <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
              Indexed Keywords / Search Tags (Comma-separated)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="e.g. laptop, stickers, cs-dept, library, charger"
              style={{
                width: '100%',
                padding: '0.7rem',
                borderRadius: '8px',
                border: '1px solid var(--border-card)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.88rem'
              }}
            />
          </div>
        </div>

        {/* SECTION 4: Prominent Visual Upload UI */}
        <div className="reclaim-card">
          <span className="label-caps" style={{ display: 'block', marginBottom: '0.75rem' }}>
            Section 4: Item Photography & Evidence Upload
          </span>

          <div style={{
            display: 'grid',
            gridTemplateColumns: imageUrl ? '1.5fr 1fr' : '1fr',
            gap: '1.5rem',
            alignItems: 'start'
          }}>
            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Item Image URL *
              </label>
              <input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Paste a publicly accessible image URL"
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.9rem',
                  marginBottom: '0.75rem'
                }}
              />

            </div>

            {/* Live Visual Preview */}
            {imageUrl && (
              <div style={{
                borderRadius: '10px',
                overflow: 'hidden',
                border: '1px solid var(--border-card)',
                backgroundColor: 'var(--bg-subtle)',
                textAlign: 'center'
              }}>
                <ItemImage
                  src={imageUrl}
                  alt="Preview"
                  style={{ width: '100%', height: '170px' }}
                />
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', padding: '0.3rem', display: 'block' }}>
                  Live visual preview
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
          <button
            type="button"
            onClick={() => navigate('/items')}
            className="btn-secondary"
            style={{ padding: '0.7rem 1.5rem' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{ padding: '0.7rem 2rem', fontSize: '0.94rem' }}
          >
            <Sparkles size={16} />
            <span>{loading ? 'Publishing Report...' : 'Publish Item to Live Registry'}</span>
          </button>
        </div>
      </form>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccess}
        onClose={() => {
          setShowSuccess(false);
          navigate(`/items/${createdItem?._id || ''}`);
        }}
        item={createdItem}
      />
    </div>
  );
}
