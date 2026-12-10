import { useState } from 'react';
import { trackEvent, usePageTracking } from '../utils/tracker';

export function DemoContactPage() {
  usePageTracking('page_view', '/demo/contact');

  const [companyName, setCompanyName] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Sending enquiry...');
    try {
      await trackEvent({
        eventType: 'enquiry',
        page: '/demo/contact',
        metadata: {
          companyName: companyName.trim(),
          messageLength: message.trim().length,
        },
      });
      setStatus('Thank you! Your enquiry has been recorded.');
      setCompanyName('');
      setMessage('');
    } catch {
      setStatus('Failed to send enquiry.');
    }
  };

  return (
    <div style={{ background: '#fff', padding: '2rem', borderRadius: '8px', border: '1px solid #e2e8f0', maxWidth: '560px' }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>Contact Sales</h1>
      <p style={{ color: '#475569', marginBottom: '1.25rem' }}>
        Request a personalized demo of AureliaERP for your organization.
      </p>

      {status && (
        <div style={{ padding: '0.75rem', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '6px', marginBottom: '1rem' }}>
          {status}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="demo-company-name" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Company Name
          </label>
          <input
            id="demo-company-name"
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          />
        </div>
        <div>
          <label htmlFor="demo-message" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Enquiry Details
          </label>
          <textarea
            id="demo-message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          />
        </div>
        <button
          type="submit"
          style={{ background: '#2563eb', color: '#fff', padding: '0.75rem 1.25rem', borderRadius: '6px', border: 'none', cursor: 'pointer', fontWeight: 500 }}
        >
          Submit Enquiry
        </button>
      </form>
    </div>
  );
}
