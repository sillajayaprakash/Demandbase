import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getVisitorIdentity, trackEvent, usePageTracking } from '../utils/tracker';

export function DemoHomePage() {
  usePageTracking('page_view', '/demo');
  const [brochureStatus, setBrochureStatus] = useState('');

  const handleBrochureDownload = async () => {
    const { sessionId } = getVisitorIdentity();
    setBrochureStatus('Downloading brochure...');
    try {
      const pdfRes = await fetch('/aurelia-erp-brochure.pdf');
      if (!pdfRes.ok) {
        throw new Error('Brochure file unavailable');
      }
      const blob = await pdfRes.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'AureliaERP-Product-Brochure.pdf';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      await trackEvent({
        eventType: 'brochure_download',
        page: '/demo',
        metadata: { asset: 'aurelia-erp-brochure.pdf' },
        idempotencyKey: `brochure_${sessionId}`,
      });
      setBrochureStatus('Brochure downloaded and activity recorded.');
    } catch {
      setBrochureStatus('Failed to download brochure.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <section style={{ background: '#fff', padding: '2.5rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.75rem', color: '#0f172a' }}>
          Modern ERP Built for Jewellery Manufacturers &amp; Wholesalers
        </h1>
        <p style={{ color: '#475569', fontSize: '1.05rem', maxWidth: '700px', marginBottom: '1.5rem' }}>
          AureliaERP unifies inventory,karat-level BOM tracking, wholesale order management, and multi-branch retail operations in one cloud platform.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <Link
            to="/demo/pricing"
            style={{ background: '#2563eb', color: '#fff', padding: '0.75rem 1.25rem', borderRadius: '6px', textDecoration: 'none', fontWeight: 500 }}
          >
            View Pricing
          </Link>
          <button
            type="button"
            onClick={handleBrochureDownload}
            style={{ background: '#0f172a', color: '#fff', padding: '0.75rem 1.25rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 500 }}
          >
            Download Product Brochure
          </button>
          {brochureStatus && <span style={{ color: '#0369a1', fontSize: '0.9rem' }}>{brochureStatus}</span>}
        </div>
      </section>
    </div>
  );
}
