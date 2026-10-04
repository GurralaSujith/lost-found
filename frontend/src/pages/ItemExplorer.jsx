import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  LayoutGrid, 
  List, 
  Filter, 
  X, 
  RefreshCw, 
  SlidersHorizontal,
  FolderOpen
} from 'lucide-react';
import { fetchItems, fetchCategories, fetchLocations } from '../services/api';
import ItemCard from '../components/ItemCard';

export default function ItemExplorer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  
  // Filter States
  const [type, setType] = useState(initialType);
  const [search, setSearch] = useState(initialSearch);
  const [status, setStatus] = useState('all');
  const [categoryId, setCategoryId] = useState('all');
  const [locationId, setLocationId] = useState('all');
  const [color, setColor] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync state if query params change in URL
  useEffect(() => {
    const urlType = searchParams.get('type');
    const urlSearch = searchParams.get('search');
    if (urlType) setType(urlType);
    if (urlSearch !== null) setSearch(urlSearch);
  }, [searchParams]);

  // Load Categories & Locations
  useEffect(() => {
    const loadMeta = async () => {
      try {
        const [catRes, locRes] = await Promise.all([
          fetchCategories(),
          fetchLocations()
        ]);
        if (catRes.success) setCategories(catRes.categories);
        if (locRes.success) setLocations(locRes.locations);
      } catch (err) {
        console.error('Failed loading categories/locations', err);
      }
    };
    loadMeta();
  }, []);

  // Fetch Items whenever filters change
  const loadItems = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (type !== 'all') params.type = type;
      if (status !== 'all') params.status = status;
      if (categoryId !== 'all') params.categoryId = categoryId;
      if (locationId !== 'all') params.locationId = locationId;
      if (color !== 'all') params.color = color;
      if (search.trim()) params.search = search.trim();

      const res = await fetchItems(params);
      if (res.success) {
        setItems(res.items);
      }
    } catch (err) {
      console.error('Error fetching items:', err);
      setError('Failed to query items from MongoDB Atlas. Please ensure the backend is connected.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [type, status, categoryId, locationId, color]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadItems();
  };

  const resetFilters = () => {
    setType('all');
    setStatus('all');
    setCategoryId('all');
    setLocationId('all');
    setColor('all');
    setSearch('');
    setSearchParams({});
  };

  const hasActiveFilters = type !== 'all' || status !== 'all' || categoryId !== 'all' || locationId !== 'all' || color !== 'all' || search.trim() !== '';

  return (
    <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.75rem 1.5rem 3.5rem' }}>
      {/* Title & View Switcher */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '2.1rem', lineHeight: 1.15 }}>Explore Reports</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            Catalogued student reports and campus custody records ({items.length} items found)
          </p>
        </div>

        {/* View Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', backgroundColor: 'var(--bg-subtle)', padding: '0.25rem', borderRadius: '10px' }}>
          <button
            onClick={() => setViewMode('grid')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '7px',
              border: 'none',
              background: viewMode === 'grid' ? '#ffffff' : 'transparent',
              color: viewMode === 'grid' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.8rem',
              cursor: 'pointer',
              boxShadow: viewMode === 'grid' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none'
            }}
          >
            <LayoutGrid size={15} />
            <span>Grid</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '7px',
              border: 'none',
              background: viewMode === 'list' ? '#ffffff' : 'transparent',
              color: viewMode === 'list' ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.8rem',
              cursor: 'pointer',
              boxShadow: viewMode === 'list' ? '0 1px 3px rgba(0,0,0,0.06)' : 'none'
            }}
          >
            <List size={15} />
            <span>List</span>
          </button>
        </div>
      </div>

      {/* Visually Distinctive Filter System */}
      <div className="reclaim-card" style={{ marginBottom: '1.75rem', padding: '1.15rem 1.35rem' }}>
        {/* Top Filter Bar: Search + Type Segmented Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {/* Segmented Type Controller */}
          <div style={{ display: 'inline-flex', backgroundColor: 'var(--bg-subtle)', borderRadius: '9999px', padding: '0.25rem' }}>
            <button
              onClick={() => setType('all')}
              className={`scope-pill ${type === 'all' ? 'active' : 'inactive'}`}
            >
              All Types
            </button>
            <button
              onClick={() => setType('lost')}
              className={`scope-pill ${type === 'lost' ? 'active' : 'inactive'}`}
              style={type === 'lost' ? { backgroundColor: 'var(--lost-text)' } : {}}
            >
              Lost Only
            </button>
            <button
              onClick={() => setType('found')}
              className={`scope-pill ${type === 'found' ? 'active' : 'inactive'}`}
              style={type === 'found' ? { backgroundColor: 'var(--found-text)' } : {}}
            >
              Found Only
            </button>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} style={{ flex: 1, minWidth: '220px', display: 'flex', alignItems: 'center' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-page)',
              border: '1px solid var(--border-card)',
              borderRadius: '8px',
              padding: '0.4rem 0.75rem',
              width: '100%'
            }}>
              <Search size={16} color="var(--text-muted)" style={{ marginRight: '0.5rem', flexShrink: 0 }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search keywords, items, tags..."
                style={{
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  width: '100%',
                  fontSize: '0.86rem'
                }}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => { setSearch(''); loadItems(); }}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Bottom Filter Controls: Dropdown Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {/* Status filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span className="label-caps" style={{ fontSize: '0.68rem' }}>Status:</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-card)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Statuses</option>
              <option value="active">Active (Investigating)</option>
              <option value="matched">Matched</option>
              <option value="claimed">Claimed</option>
              <option value="returned">Returned</option>
            </select>
          </div>

          {/* Category filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span className="label-caps" style={{ fontSize: '0.68rem' }}>Category:</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-card)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Location filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span className="label-caps" style={{ fontSize: '0.68rem' }}>Location:</span>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-card)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                maxWidth: '190px'
              }}
            >
              <option value="all">All Campus Locations</option>
              {locations.map((loc) => (
                <option key={loc._id} value={loc._id}>{loc.name}</option>
              ))}
            </select>
          </div>

          {/* Color filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <span className="label-caps" style={{ fontSize: '0.68rem' }}>Color:</span>
            <select
              value={color}
              onChange={(e) => setColor(e.target.value)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '8px',
                border: '1px solid var(--border-card)',
                backgroundColor: 'var(--bg-page)',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                cursor: 'pointer'
              }}
            >
              <option value="all">Any Color</option>
              <option value="black">Black</option>
              <option value="white">White</option>
              <option value="silver">Silver / Grey</option>
              <option value="brown">Brown</option>
              <option value="blue">Blue</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '0.78rem',
                cursor: 'pointer',
                textDecoration: 'underline',
                marginLeft: 'auto'
              }}
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Main Items Display */}
      {loading ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-muted)' }}>
          <RefreshCw size={28} className="animate-spin" style={{ margin: '0 auto 0.75rem' }} />
          <p>Querying MongoDB Atlas collection with active filters...</p>
        </div>
      ) : error ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--lost-text)' }}>
          <p>{error}</p>
          <button onClick={loadItems} className="btn-secondary" style={{ marginTop: '1rem' }}>
            Retry Query
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="reclaim-card" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--text-secondary)' }}>
          <FolderOpen size={42} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.35rem' }}>No matching reports found</h3>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '440px', margin: '0 auto 1.25rem' }}>
            We couldn't find any items matching your current criteria in the live database. Try loosening your filters or search terms.
          </p>
          {hasActiveFilters && (
            <button onClick={resetFilters} className="btn-secondary">
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(280px, 1fr))' : '1fr',
          gap: '1.25rem'
        }}>
          {items.map((item) => (
            <ItemCard key={item._id} item={item} viewMode={viewMode} />
          ))}
        </div>
      )}
    </div>
  );
}
