import { useState } from 'react';
import { Button } from '../common/Button';
import { AlertMessage } from '../feedback/AlertMessage';

const SIZES = ['', 'Small', 'Medium', 'Large'];
const STATUSES = ['Prospect', 'Customer', 'Inactive'];

export function CompanyForm({ initialValues = {}, onSubmit, onCancel, submitLabel = 'Save Company' }) {
  const [form, setForm] = useState({
    name: initialValues.name || '',
    website: initialValues.website || '',
    industry: initialValues.industry || '',
    location: initialValues.location || '',
    employeeCount: initialValues.employeeCount ?? '',
    annualRevenue: initialValues.annualRevenue ?? '',
    companySize: initialValues.companySize || '',
    status: initialValues.status || 'Prospect',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) {
      setError('Company name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        website: form.website.trim(),
        industry: form.industry.trim(),
        location: form.location.trim(),
        companySize: form.companySize,
        status: form.status,
      };
      if (form.employeeCount !== '') payload.employeeCount = Number(form.employeeCount);
      if (form.annualRevenue !== '') payload.annualRevenue = Number(form.annualRevenue);

      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Unable to save company.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '0.5rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {error && <AlertMessage variant="error" message={error} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div>
          <label htmlFor="company-name" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Company Name *
          </label>
          <input id="company-name" type="text" value={form.name} onChange={handleChange('name')} required style={inputStyle} />
        </div>

        <div>
          <label htmlFor="company-website" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Website
          </label>
          <input id="company-website" type="text" value={form.website} onChange={handleChange('website')} placeholder="https://example.com" style={inputStyle} />
        </div>

        <div>
          <label htmlFor="company-industry" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Industry
          </label>
          <input id="company-industry" type="text" value={form.industry} onChange={handleChange('industry')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="company-location" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Location
          </label>
          <input id="company-location" type="text" value={form.location} onChange={handleChange('location')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="company-employees" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Employee Count
          </label>
          <input id="company-employees" type="number" min="0" value={form.employeeCount} onChange={handleChange('employeeCount')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="company-revenue" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Annual Revenue (USD)
          </label>
          <input id="company-revenue" type="number" min="0" value={form.annualRevenue} onChange={handleChange('annualRevenue')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="company-size" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Company Size
          </label>
          <select id="company-size" value={form.companySize} onChange={handleChange('companySize')} style={inputStyle}>
            {SIZES.map((s) => (
              <option key={s || 'none'} value={s}>
                {s || 'Select size'}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="company-status" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Status
          </label>
          <select id="company-status" value={form.status} onChange={handleChange('status')} style={inputStyle}>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
