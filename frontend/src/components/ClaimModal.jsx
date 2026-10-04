import React, { useState } from 'react';
import { X, ShieldCheck, Upload, AlertCircle, CheckCircle } from 'lucide-react';
import { createClaim } from '../services/api';

export default function ClaimModal({ isOpen, onClose, item, onClaimSubmitted = () => {} }) {
  const [evidence, setEvidence] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!evidence.trim()) {
      setError('Please describe your proof of ownership or identifying characteristics.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      // In production or demo, Sujith is claimant
      const res = await createClaim({
        itemId: item._id,
        claimantId: '670011223344556677889901',
        evidence,
        proofImageUrl
      });

      setSuccess(true);
      onClaimSubmitted(res.claim);
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1800);
    } catch (err) {
      console.error('Claim submission error:', err);
      setError(err.response?.data?.message || 'Failed to submit claim. Please try again.');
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
          maxWidth: '520px',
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
          <ShieldCheck size={22} color="var(--forest-green)" />
          <h2 style={{ fontSize: '1.35rem', lineHeight: 1.2 }}>Submit Ownership Claim</h2>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
          File a verified claim for <strong>{item.title}</strong>. Campus security and recovery staff review all verification evidence.
        </p>

        {error && (
          <div style={{
            backgroundColor: 'var(--lost-bg)',
            color: 'var(--lost-text)',
            border: '1px solid var(--lost-border)',
            padding: '0.6rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div style={{
            textAlign: 'center',
            padding: '2rem 1rem',
            color: 'var(--found-text)'
          }}>
            <CheckCircle size={44} style={{ margin: '0 auto 0.75rem' }} />
            <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem', color: 'var(--found-text)' }}>Claim Filed</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Your evidence has been transmitted to the recovery office for review.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Proof of Ownership / Distinctive Markers *
              </label>
              <textarea
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                placeholder="Describe specific features: serial number, lock screen wallpaper, scratches, internal contents, or NetID credentials..."
                rows={4}
                required
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem',
                  fontFamily: 'inherit',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            <div>
              <label className="label-caps" style={{ display: 'block', marginBottom: '0.4rem' }}>
                Supporting Evidence Photo / Receipt URL (Optional)
              </label>
              <input
                type="url"
                value={proofImageUrl}
                onChange={(e) => setProofImageUrl(e.target.value)}
                placeholder="https://... photo of receipt, warranty, or previous selfie with item"
                style={{
                  width: '100%',
                  padding: '0.65rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-card)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
            </div>

            <div style={{
              backgroundColor: 'var(--bg-subtle)',
              padding: '0.75rem 0.9rem',
              borderRadius: '8px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)'
            }}>
              ⚖️ Claims are matched against university security registry logs. False claims are subject to the Campus Academic Integrity and Conduct code.
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" onClick={onClose} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Submitting Claim...' : 'Submit Claim for Review'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
