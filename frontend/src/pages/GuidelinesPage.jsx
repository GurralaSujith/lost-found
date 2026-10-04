import React from 'react';
import { HelpCircle, Shield, Clock, MapPin, CheckCircle2 } from 'lucide-react';

export default function GuidelinesPage() {
  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '1.75rem 1.5rem 4rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem', lineHeight: 1.15 }}>Campus Recovery Guidelines</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: '0.25rem' }}>
          Standard operating procedures for lost item reporting, custody transfers, and physical verification.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="reclaim-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
            <Shield size={20} color="var(--forest-green)" />
            <h2 style={{ fontSize: '1.25rem' }}>1. Ownership Verification Standards</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            To protect student and faculty property, physical handover requires verifiable proof of identity:
          </p>
          <ul style={{ paddingLeft: '1.25rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <li><strong>Laptops & Tablets:</strong> Demonstrating login credentials with campus NetID, or providing serial number confirmation.</li>
            <li><strong>Wallets & IDs:</strong> Presentation of a matching government-issued photo ID (driver’s license, passport) or student directory match.</li>
            <li><strong>Keys & Fobs:</strong> Identification of unique key tags, fob manufacturer, and testing against dormitory or vehicle lock.</li>
          </ul>
        </div>

        <div className="reclaim-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
            <Clock size={20} color="var(--amber-text)" />
            <h2 style={{ fontSize: '1.25rem' }}>2. Retention & Custody Timeline</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            Unclaimed items are retained at central facility lockboxes according to university policy:
          </p>
          <ul style={{ paddingLeft: '1.25rem', marginTop: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
            <li><strong>High Value Electronics & IDs:</strong> Held for 90 days before submission to Campus Police Property Division.</li>
            <li><strong>Clothing & Books:</strong> Retained for 30 days before donation to campus student initiatives.</li>
          </ul>
        </div>

        <div className="reclaim-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.65rem' }}>
            <MapPin size={20} color="var(--forest-green)" />
            <h2 style={{ fontSize: '1.25rem' }}>3. Physical Handover Desks</h2>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>
            <strong>Central Library Circulation Desk:</strong> Monday – Friday: 8:00 AM – 9:00 PM<br />
            <strong>Campus Security Headquarters (Main Hall):</strong> 24/7 Intake & Emergency Inquiries
          </p>
        </div>
      </div>
    </div>
  );
}
