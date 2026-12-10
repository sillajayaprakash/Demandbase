import { Link } from 'react-router-dom';
import { usePageTracking } from '../utils/tracker';

export function DemoPricingPage() {
  usePageTracking('pricing_view', '/demo/pricing');

  const tiers = [
    { name: 'Starter', price: '$299/mo', desc: 'Up to 10 users, core inventory & invoicing.' },
    { name: 'Growth', price: '$699/mo', desc: 'Up to 50 users, manufacturing BOM & B2B portal.' },
    { name: 'Enterprise', price: 'Custom', desc: 'Unlimited branches, dedicated SLA & API access.' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.75rem' }}>Transparent Pricing</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        {tiers.map((t) => (
          <div key={t.name} style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <h2>{t.name}</h2>
            <p style={{ fontSize: '1.5rem', fontWeight: 700, margin: '0.5rem 0' }}>{t.price}</p>
            <p style={{ color: '#475569', marginBottom: '1rem' }}>{t.desc}</p>
            <Link to="/demo/contact" style={{ color: '#2563eb', fontWeight: 500 }}>
              Request Quote →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
