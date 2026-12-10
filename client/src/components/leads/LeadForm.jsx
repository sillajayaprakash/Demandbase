import { useEffect, useState } from 'react';
import { apiRequest } from '../../utils/api';
import { Button } from '../common/Button';
import { AlertMessage } from '../feedback/AlertMessage';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Converted', 'Lost'];

export function LeadForm({ initialValues = {}, companies = [], onSubmit, onCancel, submitLabel = 'Save Lead' }) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    companyId: initialValues.companyId?._id || initialValues.companyId || '',
    contactId: initialValues.contactId?._id || initialValues.contactId || '',
    status: initialValues.status || 'New',
    value: initialValues.value ?? '',
    followUpAt: initialValues.followUpAt ? String(initialValues.followUpAt).slice(0, 10) : '',
    notes: initialValues.notes || '',
  });
  const [contacts, setContacts] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!form.companyId) {
      setContacts([]);
      return;
    }
    apiRequest(`/contacts?companyId=${form.companyId}&limit=100`)
      .then((res) => setContacts(res.data?.contacts || []))
      .catch(() => setContacts([]));
  }, [form.companyId]);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setForm((prev) => ({
      ...prev,
      [field]: val,
      ...(field === 'companyId' ? { contactId: '' } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.title.trim() || !form.companyId) {
      setError('Lead title and company are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: form.title.trim(),
        companyId: form.companyId,
        contactId: form.contactId || null,
        status: form.status,
        notes: form.notes.trim(),
        followUpAt: form.followUpAt || null,
      };
      if (form.value !== '') payload.value = Number(form.value);

      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Unable to save lead.');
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
          <label htmlFor="lead-title" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Lead Title *
          </label>
          <input id="lead-title" type="text" value={form.title} onChange={handleChange('title')} required style={inputStyle} />
        </div>

        <div>
          <label htmlFor="lead-company" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Company *
          </label>
          <select id="lead-company" value={form.companyId} onChange={handleChange('companyId')} required style={inputStyle}>
            <option value="">Select company</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lead-contact" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Contact
          </label>
          <select id="lead-contact" value={form.contactId} onChange={handleChange('contactId')} style={inputStyle} disabled={!form.companyId}>
            <option value="">No contact selected</option>
            {contacts.map((ct) => (
              <option key={ct._id} value={ct._id}>
                {ct.firstName} {ct.lastName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lead-status" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Status
          </label>
          <select id="lead-status" value={form.status} onChange={handleChange('status')} style={inputStyle}>
            {LEAD_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lead-value" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Deal Value (USD)
          </label>
          <input id="lead-value" type="number" min="0" value={form.value} onChange={handleChange('value')} style={inputStyle} />
        </div>

        <div>
          <label htmlFor="lead-followup" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
            Follow-up Date
          </label>
          <input id="lead-followup" type="date" value={form.followUpAt} onChange={handleChange('followUpAt')} style={inputStyle} />
        </div>
      </div>

      <div>
        <label htmlFor="lead-notes" style={{ display: 'block', marginBottom: '0.25rem', fontWeight: 500 }}>
          Notes
        </label>
        <textarea id="lead-notes" rows={3} value={form.notes} onChange={handleChange('notes')} style={inputStyle} />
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
