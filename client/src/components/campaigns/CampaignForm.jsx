import { useState } from 'react';
import { Button } from '../common/Button';
import { AlertMessage } from '../feedback/AlertMessage';

const CAMPAIGN_STATUSES = ['Draft', 'Active', 'Completed'];
const COMPANY_SIZES = ['Small', 'Medium', 'Large', 'Enterprise'];

function formatDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function CampaignForm({ initialData = null, onSubmit, onCancel, submitLabel = 'Save Campaign' }) {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [startDate, setStartDate] = useState(formatDateInput(initialData?.startDate));
  const [endDate, setEndDate] = useState(formatDateInput(initialData?.endDate));
  const [status, setStatus] = useState(initialData?.status || 'Draft');

  const [industry, setIndustry] = useState(initialData?.targetCriteria?.industry || '');
  const [location, setLocation] = useState(initialData?.targetCriteria?.location || '');
  const [minIntentScore, setMinIntentScore] = useState(
    initialData?.targetCriteria?.minIntentScore ?? ''
  );
  const [companySize, setCompanySize] = useState(
    Array.isArray(initialData?.targetCriteria?.companySize)
      ? initialData.targetCriteria.companySize[0] || ''
      : initialData?.targetCriteria?.companySize || ''
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const inputStyle = {
    width: '100%',
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.9375rem',
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Campaign name is required.');
      return;
    }
    if (!startDate || !endDate) {
      setError('Start date and end date are required.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setError('End date must be on or after start date.');
      return;
    }

    const targetCriteria = {};
    if (industry.trim()) targetCriteria.industry = industry.trim();
    if (location.trim()) targetCriteria.location = location.trim();
    if (minIntentScore !== '') targetCriteria.minIntentScore = Number(minIntentScore);
    if (companySize) targetCriteria.companySize = companySize;

    setSubmitting(true);
    try {
      await onSubmit({
        name: name.trim(),
        description: description.trim(),
        startDate,
        endDate,
        status,
        targetCriteria,
      });
    } catch (err) {
      setError(err.message || 'Failed to save campaign.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {error && <AlertMessage type="error" message={error} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>
            Campaign Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Q4 Jewellery ABM"
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>
            Status
          </label>
          <select value={status} onChange={(e) => setStatus(e.target.value)} style={inputStyle}>
            {CAMPAIGN_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>
            Start Date *
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>
            End Date *
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={inputStyle}
            required
          />
        </div>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>
          Description
        </label>
        <textarea
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Campaign goals and messaging..."
          style={inputStyle}
        />
      </div>

      <div>
        <h3 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>Target Audience Criteria</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <input
            type="text"
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            placeholder="Industry (e.g., Jewellery)"
            style={inputStyle}
          />
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (e.g., India)"
            style={inputStyle}
          />
          <input
            type="number"
            min={0}
            max={100}
            value={minIntentScore}
            onChange={(e) => setMinIntentScore(e.target.value)}
            placeholder="Min Intent Score (0-100)"
            style={inputStyle}
          />
          <select value={companySize} onChange={(e) => setCompanySize(e.target.value)} style={inputStyle}>
            <option value="">Any Company Size</option>
            {COMPANY_SIZES.map((sz) => (
              <option key={sz} value={sz}>
                {sz}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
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
