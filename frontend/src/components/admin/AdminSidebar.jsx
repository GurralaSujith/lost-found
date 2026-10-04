import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Users, 
  PackageOpen, 
  Search, 
  Archive, 
  FileCheck2, 
  ScrollText, 
  ArrowLeftRight, 
  LogOut,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminSidebar({ mobileOpen = false, onCloseMobile = () => {} }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const adminNav = [
    { to: '/admin/dashboard', label: 'Command Center', icon: ShieldCheck, end: true },
    { to: '/admin/users', label: 'User Directory', icon: Users },
    { to: '/admin/reports', label: 'All Reports', icon: PackageOpen, end: true },
    { to: '/admin/lost-reports', label: 'Lost Inquiries', icon: Search },
    { to: '/admin/found-reports', label: 'Found Registry', icon: Archive },
    { to: '/admin/claims', label: 'Ownership Claims', icon: FileCheck2 },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
  ];

  const content = (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Brand & Admin Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', paddingLeft: '0.25rem' }}>
        <div style={{
          width: '38px',
          height: '38px',
          borderRadius: '10px',
          backgroundColor: '#0e281b',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#e2f5ea',
          fontWeight: 800,
          fontFamily: 'var(--font-serif)',
          fontSize: '1.25rem',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
        }}>
          R
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.1, color: 'var(--text-primary)', margin: 0 }}>
              RECLAIM
            </h2>
            <span style={{
              fontSize: '0.62rem',
              backgroundColor: '#143826',
              color: '#ffffff',
              padding: '0.12rem 0.4rem',
              borderRadius: '4px',
              fontWeight: 700,
              letterSpacing: '0.04em'
            }}>
              ADMIN
            </span>
          </div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Security & Oversight Hub
          </span>
        </div>
      </div>

      {/* Admin Status Pill */}
      <div style={{
        backgroundColor: 'var(--sage-accent)',
        borderRadius: '8px',
        padding: '0.5rem 0.75rem',
        marginBottom: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '0.75rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--sage-text)', fontWeight: 600 }}>
          <span style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: '#16a34a',
            display: 'inline-block'
          }} />
          <span>Full Authorization</span>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>5 DBs Live</span>
      </div>

      {/* Navigation List */}
      <nav style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.25rem', paddingRight: '0.2rem' }}>
        {adminNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.85rem',
                borderRadius: '9px',
                fontSize: '0.86rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? '#0e281b' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--sage-accent)' : 'transparent',
                textDecoration: 'none',
                transition: 'all 0.15s ease'
              })}
            >
              <Icon size={17} strokeWidth={2} />
              <span style={{ flex: 1 }}>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Switcher & Logout */}
      <div style={{ paddingTop: '0.85rem', borderTop: '1px solid var(--border-main)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
        <NavLink
          to="/dashboard"
          onClick={onCloseMobile}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.55rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            color: 'var(--text-primary)',
            backgroundColor: 'var(--bg-subtle)',
            textDecoration: 'none',
            fontWeight: 600
          }}
        >
          <ArrowLeftRight size={15} color="var(--forest-green)" />
          <span>Switch to User View</span>
        </NavLink>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.55rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            color: '#b91c1c',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'left',
            fontWeight: 600
          }}
        >
          <LogOut size={15} />
          <span>Admin Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="desktop-only" style={{
        width: 'var(--sidebar-width)',
        backgroundColor: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-main)',
        height: '100vh',
        position: 'sticky',
        top: 0,
        padding: '1.25rem 1rem',
        userSelect: 'none',
        zIndex: 40,
        boxSizing: 'border-box'
      }}>
        {content}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <>
          <div
            onClick={onCloseMobile}
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(25, 28, 29, 0.5)',
              backdropFilter: 'blur(3px)',
              zIndex: 100
            }}
          />
          <div style={{
            position: 'fixed',
            top: 0,
            bottom: 0,
            left: 0,
            width: '270px',
            backgroundColor: 'var(--bg-sidebar)',
            borderRight: '1px solid var(--border-main)',
            boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
            zIndex: 110,
            padding: '1.25rem 1rem'
          }}>
            {content}
          </div>
        </>
      )}
    </>
  );
}
