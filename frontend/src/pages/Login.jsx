import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Mail, ArrowRight, AlertCircle, Sparkles, UserCheck, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.registeredMessage || '');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const from = location.state?.from?.pathname || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!identifier.trim() || !password) {
      setError('Please provide your Email, Username, or Student/Faculty ID, and Password.');
      return;
    }

    try {
      setSubmitting(true);
      const user = await login(identifier.trim(), password);

      // Role-based redirection dictated solely by MongoDB/Backend
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from || '/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid credentials. Please verify your login details.');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper buttons that populate credentials into the form inputs
  const fillDemo = (id, pwd) => {
    setIdentifier(id);
    setPassword(pwd);
    setError('');
    setSuccessMsg('');
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'var(--bg-page)',
      padding: '1.5rem',
      position: 'relative'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '450px',
        backgroundColor: 'var(--bg-card)',
        borderRadius: '16px',
        border: '1px solid var(--border-main)',
        boxShadow: '0 10px 30px rgba(15, 45, 30, 0.08)',
        padding: '2.5rem 2rem',
        position: 'relative'
      }}>
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '14px',
            backgroundColor: 'var(--forest-green)',
            color: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-serif)',
            fontSize: '1.8rem',
            fontWeight: 800,
            boxShadow: '0 4px 12px rgba(15, 45, 30, 0.25)',
            marginBottom: '0.85rem'
          }}>
            R
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--text-primary)', margin: 0 }}>
            RECLAIM
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.35rem', marginBottom: 0 }}>
            Campus Lost & Found Management System
          </p>
        </div>

        {/* Success message from registration */}
        {successMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            backgroundColor: '#dcfce7',
            border: '1px solid #bbf7d0',
            borderRadius: '10px',
            padding: '0.85rem 1rem',
            color: '#15803d',
            fontSize: '0.86rem',
            fontWeight: 600,
            marginBottom: '1.5rem'
          }}>
            <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
            backgroundColor: '#fef2f2',
            border: '1px solid #fecaca',
            borderRadius: '10px',
            padding: '0.8rem 1rem',
            color: '#b91c1c',
            fontSize: '0.84rem',
            marginBottom: '1.5rem'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '1px' }} />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              Email, Username, or Student/Faculty ID
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. admin@123 or user1@lostfind.in"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 0.9rem 0.75rem 2.5rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-main)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.92rem',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Password
              </label>
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={17} style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                style={{
                  width: '100%',
                  padding: '0.75rem 0.9rem 0.75rem 2.5rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-main)',
                  backgroundColor: 'var(--bg-page)',
                  fontSize: '0.92rem',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          <button
            id="login-submit-button"
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '0.82rem 1rem',
              fontSize: '0.95rem',
              fontWeight: 700,
              justifyContent: 'center',
              marginTop: '0.5rem',
              cursor: submitting ? 'not-allowed' : 'pointer',
              opacity: submitting ? 0.75 : 1
            }}
          >
            {submitting ? (
              <span>Authenticating with MongoDB...</span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>

        {/* Demo Fast-Fill Buttons (Fill inputs only, then user submits real API) */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px dashed var(--border-main)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
            <Sparkles size={14} color="var(--forest-green)" />
            <span>SAMPLE EVALUATION ACCOUNTS:</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
            <button
              type="button"
              onClick={() => fillDemo('user1@lostfind.in', 'Reclaim@123')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '0.55rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-subtle)',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.74rem' }}>
                <UserCheck size={13} />
                <span>Student Demo</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>user1@lostfind.in</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemo('faculty@lostfind.in', 'Reclaim@123')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '0.55rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid var(--border-main)',
                backgroundColor: 'var(--bg-subtle)',
                cursor: 'pointer',
                textAlign: 'left',
                gridColumn: 'span 1'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-primary)', fontWeight: 700, fontSize: '0.74rem' }}>
                <UserCheck size={13} />
                <span>Faculty Demo (Dr. Ananya Rao)</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>faculty@lostfind.in</span>
            </button>
          </div>
        </div>

        {/* Clickable Sign Up Link */}
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
          <Link 
            to="/register" 
            id="register-link"
            style={{ 
              color: 'var(--forest-green)', 
              fontWeight: 700, 
              textDecoration: 'underline',
              cursor: 'pointer' 
            }}
          >
            Create student/faculty account
          </Link>
        </div>
      </div>
    </div>
  );
}
