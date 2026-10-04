import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Share2, Sparkles } from 'lucide-react';

export default function SuccessModal({ isOpen, onClose, item }) {
  if (!isOpen || !item) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="reclaim-card" 
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '480px',
          width: '100%',
          padding: '2.2rem 2rem',
          textAlign: 'center',
          animation: 'fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Animated Badge Icon */}
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          backgroundColor: 'var(--sage-accent)',
          color: 'var(--forest-green)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem',
          boxShadow: '0 0 0 8px rgba(208, 232, 222, 0.4)'
        }}>
          <CheckCircle2 size={36} strokeWidth={2.2} />
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'var(--amber-bg)', color: 'var(--amber-text)', padding: '0.2rem 0.65rem', borderRadius: '9999px', fontSize: '0.74rem', fontWeight: 700, marginBottom: '0.75rem' }}>
          <Sparkles size={12} />
          <span>INDEXED ACROSS CAMPUS RECOVERY</span>
        </div>

        <h2 style={{ fontSize: '1.65rem', marginBottom: '0.5rem', lineHeight: 1.2 }}>
          Your report is now live.
        </h2>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.5rem' }}>
          <strong>"{item.title}"</strong> has been broadcast to recovery points, security officers, and the automated AI matching engine.
        </p>

        {/* Item Brief Box */}
        <div style={{
          backgroundColor: 'var(--bg-subtle)',
          borderRadius: '10px',
          padding: '0.85rem 1rem',
          textAlign: 'left',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.85rem'
        }}>
          {item.imageUrl && (
            <img 
              src={item.imageUrl} 
              alt={item.title} 
              style={{ width: '46px', height: '46px', borderRadius: '6px', objectFit: 'cover' }}
            />
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              {item.type} Report
            </div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.title}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
          <button 
            onClick={onClose} 
            className="btn-secondary"
            style={{ flex: 1, justifyContent: 'center' }}
          >
            Close
          </button>
          <Link 
            to={`/items/${item._id}`} 
            className="btn-primary"
            style={{ flex: 1, justifyContent: 'center' }}
            onClick={onClose}
          >
            <span>View Record</span>
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </div>
  );
}
