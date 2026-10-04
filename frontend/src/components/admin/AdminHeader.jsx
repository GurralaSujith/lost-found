import React from 'react';
import { Menu, ShieldCheck, LogOut, Database, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminHeader({ onOpenMobileMenu = () => {} }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header style={{
      height: '60px',
      backgroundColor: 'var(--bg-page)',
      borderBottom: '1px solid var(--border-main)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 1.5rem',
      position: 'sticky',
      top: 0,
      zIndex: 30,
      backdropFilter: 'blur(8px)'
    }}>
      {/* Left: Mobile hamburger & Multi-DB Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button
          onClick={onOpenMobileMenu}
          className="mobile-only"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0.4rem',
            color: 'var(--text-primary)'
          }}
          aria-label="Open admin menu"
        >
          <Menu size={22} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.35rem',
            backgroundColor: 'var(--sage-accent)',
            color: 'var(--sage-text)',
            padding: '0.2rem 0.65rem',
            borderRadius: '9999px',
            fontSize: '0.74rem',
            fontWeight: 700
          }}>
            <ShieldCheck size={13} />
            <span>CAMPUS SECURITY OVERSIGHT</span>
          </div>

          <span className="desktop-only" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            backgroundColor: 'var(--bg-subtle)',
            padding: '0.2rem 0.55rem',
            borderRadius: '9999px'
          }}>
            <Database size={12} color="var(--forest-green)" />
            <span>5 Atlas DBs Synchronized</span>
          </span>
        </div>
      </div>

      {/* Right: Authenticated Admin profile badge & logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.55rem',
          padding: '0.25rem 0.75rem 0.25rem 0.35rem',
          borderRadius: '9999px',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-card)',
          fontSize: '0.82rem',
          fontWeight: 600,
          color: 'var(--text-primary)'
        }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            backgroundColor: '#0e281b',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 800
          }}>
            AD
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ lineHeight: 1.1, fontSize: '0.8rem' }}>{user?.name || 'Administrator'}</span>
            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{user?.username || 'admin@123'}</span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Sign Out"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '34px',
            height: '34px',
            borderRadius: '8px',
            border: '1px solid var(--border-main)',
            backgroundColor: 'var(--bg-card)',
            color: '#b91c1c',
            cursor: 'pointer'
          }}
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
