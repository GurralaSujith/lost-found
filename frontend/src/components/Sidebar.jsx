import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Search, 
  PlusCircle, 
  GitCompare, 
  FileCheck2, 
  Bell, 
  User, 
  ShieldCheck, 
  HelpCircle, 
  Settings,
  Flame,
  Archive,
  Compass,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ unreadCount = 0 }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const navItems = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/items?type=lost', label: 'Lost Items', icon: Search },
    { to: '/items?type=found', label: 'Found Items', icon: Archive },
    { to: '/report', label: 'Report Item', icon: PlusCircle, highlight: true },
    { to: '/matches', label: 'Matches', icon: GitCompare },
    { to: '/claims', label: 'Claims', icon: FileCheck2 },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/activity', label: 'My Activity', icon: Compass },
    { to: '/profile', label: 'Profile', icon: User },
    ...(isAdmin ? [{ to: '/admin/dashboard', label: 'Admin Command', icon: ShieldCheck }] : [])
  ];

  return (
    <aside style={{
      width: 'var(--sidebar-width)',
      backgroundColor: 'var(--bg-sidebar)',
      borderRight: '1px solid var(--border-main)',
      height: '100vh',
      position: 'sticky',
      top: 0,
      display: 'flex',
      flexDirection: 'column',
      padding: '1.25rem 1rem',
      userSelect: 'none',
      zIndex: 40,
      boxSizing: 'border-box'
    }}>
      {/* Brand & Subtitle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem', paddingLeft: '0.25rem' }}>
        <div style={{
          width: '36px',
          height: '36px',
          borderRadius: '9px',
          backgroundColor: 'var(--forest-green)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontWeight: '700',
          fontFamily: 'var(--font-serif)',
          fontSize: '1.2rem',
          boxShadow: '0 2px 5px rgba(15, 45, 30, 0.2)'
        }}>
          R
        </div>
        <div>
          <h2 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.01em', lineHeight: 1.1, color: 'var(--text-primary)', margin: 0 }}>
            RECLAIM
          </h2>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
            Campus Lost & Found
          </span>
        </div>
      </div>

      {/* Amber Live Status Badge */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div className="live-mode-badge" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <span style={{ 
              width: '8px', 
              height: '8px', 
              borderRadius: '50%', 
              backgroundColor: '#d97706',
              boxShadow: '0 0 0 2px rgba(217, 119, 6, 0.25)',
              display: 'inline-block' 
            }} />
            <span style={{ letterSpacing: '-0.01em' }}>Live Recovery Mode</span>
          </div>
          <Flame size={14} color="#b45309" />
        </div>
      </div>

      {/* Nav List */}
      <nav style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.2rem', paddingRight: '0.2rem' }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.55rem 0.85rem',
                borderRadius: '10px',
                fontSize: '0.86rem',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--sage-text)' : 'var(--text-secondary)',
                backgroundColor: isActive ? 'var(--sage-accent)' : 'transparent',
                textDecoration: 'none',
                transition: 'all 0.15s ease',
                position: 'relative'
              })}
            >
              <Icon size={17} strokeWidth={2} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge > 0 && (
                <span style={{
                  backgroundColor: 'var(--forest-green)',
                  color: '#ffffff',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  padding: '0.1rem 0.45rem',
                  borderRadius: '9999px',
                  lineHeight: 1.2
                }}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Secondary Actions + Logout */}
      <div style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border-main)', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
        <NavLink
          to="/guidelines"
          style={({ isActive }) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.45rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
            textDecoration: 'none'
          })}
        >
          <HelpCircle size={16} />
          <span>Help & Guidelines</span>
        </NavLink>

        <button
          onClick={handleLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            padding: '0.45rem 0.85rem',
            borderRadius: '8px',
            fontSize: '0.82rem',
            color: '#b91c1c',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            textAlign: 'left',
            fontWeight: 500
          }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
