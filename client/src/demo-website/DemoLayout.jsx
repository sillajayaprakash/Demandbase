import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import {
  getSimulatedCompanyId,
  getVisitorIdentity,
  setSimulatedCompanyId,
} from './utils/tracker';

export function DemoLayout() {
  const [companyId, setCompanyId] = useState(() => getSimulatedCompanyId());
  const { visitorId, sessionId } = getVisitorIdentity();

  const handleCompanyChange = (e) => {
    const val = e.target.value;
    setCompanyId(val);
    setSimulatedCompanyId(val);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
      <header style={{ background: '#0f172a', color: '#fff', padding: '1rem 1.5rem' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
          <Link to="/demo" style={{ color: '#fff', fontWeight: 700, fontSize: '1.25rem', textDecoration: 'none' }}>
            AureliaERP
          </Link>
          <nav style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
            <Link to="/demo" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Home</Link>
            <Link to="/demo/product" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Product</Link>
            <Link to="/demo/pricing" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Pricing</Link>
            <Link to="/demo/about" style={{ color: '#e2e8f0', textDecoration: 'none' }}>About</Link>
            <Link to="/demo/contact" style={{ color: '#e2e8f0', textDecoration: 'none' }}>Contact</Link>
            <Link to="/dashboard" style={{ color: '#38bdf8', textDecoration: 'none', fontSize: '0.875rem' }}>
              ← MarketPulse
            </Link>
          </nav>
        </div>
      </header>

      <div style={{ background: '#e2e8f0', padding: '0.5rem 1.5rem', fontSize: '0.8125rem', color: '#334155' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <span>
            Demo Visitor: <code>{visitorId}</code> | Session: <code>{sessionId}</code>
          </span>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>Simulate Company ID (optional):</span>
            <input
              type="text"
              value={companyId}
              onChange={handleCompanyChange}
              placeholder="Paste MarketPulse Company ObjectId"
              style={{ padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid #cbd5e1', width: '240px' }}
            />
          </label>
        </div>
      </div>

      <main style={{ flex: 1, maxWidth: '1100px', width: '100%', margin: '0 auto', padding: '2rem 1.5rem' }}>
        <Outlet />
      </main>

      <footer style={{ background: '#0f172a', color: '#94a3b8', padding: '1rem 1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
        AureliaERP — Educational B2B Demo Website for MarketPulse Activity Tracking
      </footer>
    </div>
  );
}
