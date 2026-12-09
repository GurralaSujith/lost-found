import React, { useState } from 'react';
import { X, AlertTriangle, CheckCircle } from 'lucide-react';
import { createReport } from '../services/api';

export default function ReportDisputeModal({ isOpen, onClose, item }) {
  const [reason, setReason] = useState('Incorrect location information');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen || !item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await createReport({
        itemId: item._id,
        reason,
        notes
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit the report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="reclaim-card" 
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: '460px',
          width: '100%',
          padding: '1.75rem',
          position: 'relative'
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-muted)'
          }}
        >
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.4rem' }}>
          <AlertTriangle size={20} color="var(--amber-text)" />
          <h2 style={{ fontSize: '1.3rem' }}>Report Listing Issue</h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
          Flag incorrect details or notify moderation staff about <strong>{item.title}</strong>.
        </p>

        {success ? (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--found-text)' }}>
            <CheckCircle size={38} style={{ margin: '0 auto 0.5rem' }} />
            <h3 style={{ fontSize: '1.1rem', color: 'var(--found-text)' }}>Report Received</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Our team will review the listing promptly.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && <p role="alert" style={{ color: 'var(--lost-text)', fontSize: '0.85rem' }}>{error}</p>}
            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Primary Issue Category
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem'
                }}
              >
                <option value="Incorrect location information">Incorrect location information</option>
                <option value="Item already claimed or returned">Item already claimed or returned</option>
                <option value="Inaccurate photo or description">Inaccurate photo or description</option>
                <option value="Spam or prohibited item">Spam or prohibited item</option>
                <option value="Other discrepancies">Other discrepancies</option>
              </select>
            </div>

            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Additional Details
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Explain the correction or details for administrators..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem',
                  resize: 'vertical'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
