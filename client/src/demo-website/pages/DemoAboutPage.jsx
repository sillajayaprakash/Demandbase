import { usePageTracking } from '../utils/tracker';

export function DemoAboutPage() {
  usePageTracking('page_view', '/demo/about');

  return (
    <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>About AureliaERP</h1>
      <p style={{ color: '#475569', lineHeight: 1.6 }}>
        AureliaERP is a fictional B2B software vendor created for the MarketPulse educational platform.
        Its purpose is to demonstrate how website visitor sessions, pricing page visits, brochure downloads,
        and contact enquiries flow into a B2B sales and marketing intelligence system.
      </p>
    </div>
  );
}
