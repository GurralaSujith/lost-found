import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Search, 
  PlusCircle, 
  GitCompare, 
  FileCheck2, 
  X, 
  Bell, 
  User, 
  ShieldCheck,
  HelpCircle,
  Settings,
  Archive,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function MobileNav({ isOpen, onClose, unreadCount = 0 }) {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(25, 28, 29, 0.5)',
            backdropFilter: 'blur(2px)',
            zIndex: 100
          }}
        />
      )}

      {/* Slide-out Drawer */}
      <div style={{
        position: 'fixed',
        top: 0,
        bottom: 0,
        left: isOpen ? 0 : '-280px',
        width: '270px',
        backgroundColor: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-main)',
        boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
        transition: 'left 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: 110,
        display: 'flex',
        flexDirection: 'column',
        padding: '1.25rem 1rem'
      }}>
        {/* Drawer Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              backgroundColor: 'var(--forest-green)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-serif)',
              fontWeight: 700
            }}>
              R
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', lineHeight: 1.1, margin: 0, color: 'var(--text-primary)' }}>RECLAIM</h3>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Campus Recovery Hub</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Links */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem', overflowY: 'auto' }}>
          <NavLink 
            to="/dashboard" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: isActive ? 'var(--sage-text)' : 'var(--text-secondary)',
              backgroundColor: isActive ? 'var(--sage-accent)' : 'transparent',
              textDecoration: 'none',
              fontWeight: isActive ? 600 : 500
            })}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>

          <NavLink 
            to="/items?type=lost" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            })}
          >
            <Search size={18} />
            <span>Lost Items</span>
          </NavLink>

          <NavLink 
            to="/items?type=found" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            })}
          >
            <Archive size={18} />
            <span>Found Items</span>
          </NavLink>

          <NavLink 
            to="/matches" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            })}
          >
            <GitCompare size={18} />
            <span>Matches</span>
          </NavLink>

          <NavLink 
            to="/claims" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            })}
          >
            <FileCheck2 size={18} />
            <span>Claims</span>
          </NavLink>

          <NavLink 
            to="/notifications" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            })}
          >
            <Bell size={18} />
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span style={{
                marginLeft: 'auto',
                backgroundColor: 'var(--lost-text)',
                color: '#fff',
                fontSize: '0.65rem',
                padding: '0.1rem 0.4rem',
                borderRadius: '9999px',
                fontWeight: 700
              }}>
                {unreadCount}
              </span>
            )}
          </NavLink>

          <NavLink 
            to="/profile" 
            onClick={onClose}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.6rem 0.8rem',
              borderRadius: '8px',
              color: 'var(--text-secondary)',
              textDecoration: 'none'
            })}
          >
            <User size={18} />
            <span>My Profile</span>
          </NavLink>

          {isAdmin && (
            <NavLink 
              to="/admin/dashboard" 
              onClick={onClose}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.6rem 0.8rem',
                borderRadius: '8px',
                color: '#0e281b',
                backgroundColor: 'var(--sage-accent)',
                textDecoration: 'none',
                fontWeight: 700
              })}
            >
              <ShieldCheck size={18} />
              <span>Admin Center</span>
            </NavLink>
          )}
        </div>

        <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border-main)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <NavLink to="/guidelines" onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--text-muted)', fontSize: '0.82rem', textDecoration: 'none' }}>
            <HelpCircle size={16} />
            <span>Campus Recovery Guidelines</span>
          </NavLink>
          <NavLink to="/settings" onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: 'var(--text-muted)', fontSize: '0.82rem', textDecoration: 'none' }}>
            <Settings size={16} />
            <span>Settings</span>
          </NavLink>

          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              padding: '0.45rem 0',
              color: '#b91c1c',
              fontSize: '0.82rem',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 600,
              textAlign: 'left'
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Persistent Mobile Bottom Navigation */}
      <nav className="mobile-bottom-nav">
        <NavLink to="/dashboard" end className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/items?type=lost" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <Search size={20} />
          <span>Lost</span>
        </NavLink>
        <NavLink to="/report" className="bottom-nav-item center-cta">
          <div className="center-fab">
            <PlusCircle size={24} color="#ffffff" />
          </div>
          <span>Report</span>
        </NavLink>
        <NavLink to="/matches" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <GitCompare size={20} />
          <span>Matches</span>
        </NavLink>
        <NavLink to="/claims" className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}>
          <FileCheck2 size={20} />
          <span>Claims</span>
        </NavLink>
      </nav>
    </>
  );
}
