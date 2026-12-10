import { usePageTracking } from '../utils/tracker';

export function DemoProductPage() {
  usePageTracking('page_view', '/demo/product');

  return (
    <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>AureliaERP Platform Capabilities</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        <div>
          <h3>Inventory &amp; Lot Tracking</h3>
          <p style={{ color: '#475569' }}>Real-time tracking of gold weight, diamond grades, and certified stone lots.</p>
        </div>
        <div>
          <h3>Wholesale &amp; B2B Portal</h3>
          <p style={{ color: '#475569' }}>Self-service ordering for retail partners with custom price tiers.</p>
        </div>
        <div>
          <h3>Manufacturing &amp; Job Work</h3>
          <p style={{ color: '#475569' }}>Track karigar/artisan workflows, wastage, and hallmarking stages.</p>
        </div>
      </div>
    </div>
  );
}
