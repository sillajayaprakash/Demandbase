import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { EmptyState } from '../components/feedback/EmptyState';
import { AlertMessage } from '../components/feedback/AlertMessage';

const EVENT_TYPES = ['page_view', 'pricing_view', 'brochure_download', 'enquiry', 'repeat_visit'];

export function ActivityPage() {
  const [activities, setActivities] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    companyId: '',
    eventType: '',
    startDate: '',
    endDate: '',
    page: 1,
  });

  useEffect(() => {
    apiRequest('/companies?limit=100')
      .then((res) => setCompanies(res.data?.companies || []))
      .catch(() => {});
  }, []);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(filters.page));
      params.set('limit', '20');
      if (filters.companyId) params.set('companyId', filters.companyId);
      if (filters.eventType) params.set('eventType', filters.eventType);
      if (filters.startDate) params.set('startDate', filters.startDate);
      if (filters.endDate) params.set('endDate', filters.endDate);

      const res = await apiRequest(`/activities?${params.toString()}`);
      setActivities(res.data?.activities || []);
      setPagination(res.data?.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load website activities.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value, page: 1 }));
  };

  const controlStyle = {
    padding: '0.5rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
  };

  return (
    <div>
      <PageHeader
        title="Website Activity"
        subtitle="Tracked visitor sessions and engagement events from the demo ERP website"
      />

      <div className="card" style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
        <select value={filters.companyId} onChange={handleFilterChange('companyId')} style={controlStyle}>
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <select value={filters.eventType} onChange={handleFilterChange('eventType')} style={controlStyle}>
          <option value="">All Event Types</option>
          {EVENT_TYPES.map((ev) => (
            <option key={ev} value={ev}>
              {ev}
            </option>
          ))}
        </select>

        <input type="date" value={filters.startDate} onChange={handleFilterChange('startDate')} style={controlStyle} aria-label="Start date" />
        <input type="date" value={filters.endDate} onChange={handleFilterChange('endDate')} style={controlStyle} aria-label="End date" />
      </div>

      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="error" message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading activity..." />
      ) : activities.length === 0 ? (
        <EmptyState
          title="No website activity recorded"
          description="Visit the Demo ERP Website (/demo) to generate visitor activity events."
        />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem' }}>Event</th>
                <th style={{ padding: '0.75rem' }}>Page</th>
                <th style={{ padding: '0.75rem' }}>Company</th>
                <th style={{ padding: '0.75rem' }}>Visitor ID</th>
                <th style={{ padding: '0.75rem' }}>Session ID</th>
                <th style={{ padding: '0.75rem' }}>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {activities.map((a) => (
                <tr key={a._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <Badge label={a.eventType} />
                  </td>
                  <td style={{ padding: '0.75rem' }}>{a.page}</td>
                  <td style={{ padding: '0.75rem' }}>{a.companyId?.name || 'Anonymous'}</td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8125rem' }}><code>{a.visitorId || '—'}</code></td>
                  <td style={{ padding: '0.75rem', fontSize: '0.8125rem' }}><code>{a.sessionId}</code></td>
                  <td style={{ padding: '0.75rem' }}>{new Date(a.occurredAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button
                type="button"
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
