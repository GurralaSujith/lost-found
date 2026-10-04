import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Tag, DollarSign, ArrowUpRight, ImageOff } from 'lucide-react';

export default function ItemCard({ item, viewMode = 'grid' }) {
  const [imgError, setImgError] = useState(false);

  const formattedDate = item.dateReported 
    ? new Date(item.dateReported).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : 'Recent';

  const isLost = item.type === 'lost';
  const categoryName = item.categoryId?.name || 'General';
  const locationName = item.locationId?.name || 'Campus Campus';

  if (viewMode === 'list') {
    return (
      <div 
        className="reclaim-card"
        style={{
          display: 'flex',
          gap: '1.25rem',
          alignItems: 'center',
          padding: '0.9rem 1.15rem'
        }}
      >
        {/* Thumbnail */}
        <div style={{
          width: '84px',
          height: '84px',
          borderRadius: '10px',
          overflow: 'hidden',
          backgroundColor: 'var(--bg-subtle)',
          flexShrink: 0,
          position: 'relative',
          border: '1px solid var(--border-card)'
        }}>
          {!imgError && item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              onError={() => setImgError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <ImageOff size={22} />
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <span className={isLost ? 'badge-lost' : 'badge-found'}>
              {isLost ? 'LOST' : 'FOUND'}
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {categoryName}
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>•</span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              {formattedDate}
            </span>
          </div>

          <h3 style={{
            fontSize: '1.02rem',
            lineHeight: 1.3,
            marginBottom: '0.3rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            <Link to={`/items/${item._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
              {item.title}
            </Link>
          </h3>

          <p style={{
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {item.description}
          </p>
        </div>

        {/* Location & Status meta */}
        <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            <MapPin size={13} />
            <span style={{ maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {locationName}
            </span>
          </div>

          <span className={`badge-${item.status}`}>
            {item.status}
          </span>

          <Link
            to={`/items/${item._id}`}
            style={{
              fontSize: '0.78rem',
              color: 'var(--forest-green)',
              fontWeight: 600,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.15rem'
            }}
          >
            Investigate <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    );
  }

  // Grid Card View
  return (
    <div 
      className="reclaim-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        padding: '0',
        overflow: 'hidden',
        height: '100%'
      }}
    >
      {/* Image container */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '185px',
        backgroundColor: 'var(--bg-subtle)',
        overflow: 'hidden'
      }}>
        {!imgError && item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            onError={() => setImgError(true)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.35s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.04)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
            <ImageOff size={32} />
          </div>
        )}

        {/* Floating badges */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '10px',
          display: 'flex',
          gap: '0.4rem',
          zIndex: 2
        }}>
          <span className={isLost ? 'badge-lost' : 'badge-found'}>
            {isLost ? 'LOST' : 'FOUND'}
          </span>
          <span className={`badge-${item.status}`}>
            {item.status}
          </span>
        </div>

        {item.estimatedValue > 0 && (
          <div style={{
            position: 'absolute',
            bottom: '10px',
            right: '10px',
            backgroundColor: 'rgba(25, 28, 29, 0.78)',
            color: '#ffffff',
            fontSize: '0.72rem',
            fontWeight: 700,
            padding: '0.2rem 0.55rem',
            borderRadius: '6px',
            backdropFilter: 'blur(4px)'
          }}>
            ${item.estimatedValue}
          </div>
        )}
      </div>

      {/* Card Content */}
      <div style={{ padding: '1.1rem 1.25rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
          <span className="label-caps" style={{ color: 'var(--text-muted)' }}>
            {categoryName}
          </span>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {formattedDate}
          </span>
        </div>

        <h3 style={{ fontSize: '1.08rem', lineHeight: 1.3, marginBottom: '0.45rem', minHeight: '2.6rem' }}>
          <Link to={`/items/${item._id}`} style={{ textDecoration: 'none', color: 'var(--text-primary)' }}>
            {item.title}
          </Link>
        </h3>

        <p style={{
          fontSize: '0.83rem',
          color: 'var(--text-secondary)',
          lineHeight: 1.45,
          marginBottom: '0.9rem',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          flex: 1
        }}>
          {item.description}
        </p>

        {/* Location & Action */}
        <div style={{
          paddingTop: '0.75rem',
          borderTop: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.8rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-secondary)', maxWidth: '170px' }}>
            <MapPin size={13} style={{ flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {locationName}
            </span>
          </div>

          <Link
            to={`/items/${item._id}`}
            style={{
              color: 'var(--forest-green)',
              fontWeight: 700,
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.15rem',
              fontSize: '0.82rem'
            }}
          >
            Details <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
