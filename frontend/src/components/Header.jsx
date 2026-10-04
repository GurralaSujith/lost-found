import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Plus, Menu, User, Shield, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header({ 
  totalCount = 10, 
  filteredCount = 10, 
  activeScope = 'all', 
  onScopeChange = () => {},
  unreadCount = 0,
  onOpenMobileMenu = () => {}
}) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.name || 'Sujith Gurrala';
  const initial = displayName.charAt(0).toUpperCase();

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
      {/* Left: Mobile hamburger & Dataset Scope Bar */}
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
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>

        <div className="dataset-scope-bar">
          <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Analysis Dataset:</span>
          <button
            onClick={() => onScopeChange('all')}
            className={`scope-pill ${activeScope === 'all' ? 'active' : 'inactive'}`}
          >
            Entire Campus ({totalCount})
          </button>
          <button
            onClick={() => onScopeChange('active')}
            className={`scope-pill ${activeScope === 'active' ? 'active' : 'inactive'}`}
          >
            Active Inquiries
          </button>
          <span style={{
            fontSize: '0.78rem',
            backgroundColor: 'var(--bg-subtle)',
            padding: '0.2rem 0.65rem',
            borderRadius: '9999px',
            color: 'var(--text-secondary)',
            fontWeight: 500
          }}>
            Synchronized: Live Atlas DB
          </span>
        </div>
      </div>

      {/* Right: Quick actions, profile & logout */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        {isAdmin && (
          <Link
            to="/admin/dashboard"
            className="desktop-only"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              backgroundColor: '#0e281b',
              color: '#e2f5ea',
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.8rem',
              fontWeight: 700,
              textDecoration: 'none'
            }}
          >
            <Shield size={14} />
            <span>Admin Center</span>
          </Link>
        )}

        <Link to="/report" className="btn-primary" style={{ padding: '0.42rem 0.95rem', fontSize: '0.82rem' }}>
          <Plus size={15} />
          <span>Report Item</span>
        </Link>

        <Link
          to="/notifications"
          style={{
            position: 'relative',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            border: '1px solid var(--border-card)',
            backgroundColor: 'var(--bg-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)',
            textDecoration: 'none'
          }}
          title="Notifications"
        >
          <Bell size={17} />
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              backgroundColor: 'var(--lost-text)',
              color: '#ffffff',
              fontSize: '0.62rem',
              fontWeight: 700,
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 0 2px var(--bg-page)'
            }}>
              {unreadCount}
            </span>
          )}
        </Link>

        <Link
          to="/profile"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.25rem 0.65rem 0.25rem 0.35rem',
            borderRadius: '9999px',
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-card)',
            textDecoration: 'none',
            color: 'var(--text-primary)',
            fontSize: '0.82rem',
            fontWeight: 600
          }}
        >
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            backgroundColor: 'var(--forest-green)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: 700
          }}>
            {initial}
          </div>
          <span className="desktop-only" style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {displayName}
          </span>
        </Link>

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
