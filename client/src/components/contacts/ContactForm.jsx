import { useState } from 'react';
import { Button } from '../common/Button';
import { AlertMessage } from '../feedback/AlertMessage';

export function ContactForm({ initialValues = {}, companies = [], onSubmit, onCancel, submitLabel = 'Save Contact' }) {
  const [form, setForm] = useState({
    firstName: initialValues.firstName || '',
    lastName: initialValues.lastName || '',
    email: initialValues.email || '',
    phone: initialValues.phone || '',
    designation: initialValues.designation || '',
    companyId: initialValues.companyId?._id || initialValues.companyId || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.firstName.trim() || !form.lastName.trim() || !form.companyId) {
      setError('First name, last name, and company are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        designation: form.designation.trim(),
        companyId: form.companyId,
      });
    } catch (err) {
      setError(err.message || 'Unable to save contact.');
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
          <label htmlFor="contact-first-name" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            First Name *
          </label>
          <input id="contact-first-name" type="text" value={form.firstName} onChange={handleChange('firstName')} required style={inputStyle} />
        </div>

        <div>
          <label htmlFor="contact-last-name" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Last Name *
          </label>
          <input id="contact-last-name" type="text" value={form.lastName} onChange={handleChange('lastName')} required style={inputStyle} />
        </div>

        <div>
          <label htmlFor="contact-email" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Email
          </label>
          <input id="contact-email" type="email" value={form.email} onChange={handleChange('email')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="contact-phone" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Phone
          </label>
          <input id="contact-phone" type="text" value={form.phone} onChange={handleChange('phone')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="contact-designation" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Designation
          </label>
          <input id="contact-designation" type="text" value={form.designation} onChange={handleChange('designation')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="contact-company" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Company *
          </label>
          <select id="contact-company" value={form.companyId} onChange={handleChange('companyId')} required style={inputStyle}>
            <option value="">Select company</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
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
