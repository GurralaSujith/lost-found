import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileNav from './MobileNav';
import { fetchNotifications, fetchItemStats } from '../services/api';

export default function UserLayout() {
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalItems, setTotalItems] = useState(10);
  const [activeScope, setActiveScope] = useState('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadGlobalMeta = async () => {
    try {
      const [notifRes, statsRes] = await Promise.all([
        fetchNotifications().catch(() => ({ success: false })),
        fetchItemStats().catch(() => ({ success: false }))
      ]);

      if (notifRes.success) {
        setUnreadCount(notifRes.unreadCount || 0);
      }
      if (statsRes.success) {
        const total = (statsRes.stats.totalLost || 0) + (statsRes.stats.totalFound || 0);
        setTotalItems(total);
      }
    } catch (err) {
      console.warn('Global meta load issue:', err);
    }
  };

  useEffect(() => {
    loadGlobalMeta();
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-page)' }}>
      {/* Desktop Fixed Left Sidebar */}
      <Sidebar unreadCount={unreadCount} />

      {/* Mobile Navigation & Drawer */}
      <MobileNav 
        isOpen={mobileMenuOpen} 
        onClose={() => setMobileMenuOpen(false)} 
        unreadCount={unreadCount} 
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Top Bar with Dataset Scope & Quick Profile */}
        <Header
          totalCount={totalItems}
          activeScope={activeScope}
          onScopeChange={setActiveScope}
          unreadCount={unreadCount}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Page Routing Outlet */}
        <main style={{ flex: 1, paddingBottom: '4rem' }}>
          <Outlet context={{ onRefreshNotifications: loadGlobalMeta }} />
        </main>
      </div>
    </div>
  );
}
