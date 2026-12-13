import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { EmptyState } from '../components/feedback/EmptyState';
import { CampaignForm } from '../components/campaigns/CampaignForm';

export function CampaignsPage() {
  const { user } = useAuth();
  const canManage = user && (user.role === 'Admin' || user.role === 'Marketing Manager');

  const [campaigns, setCampaigns] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    page: 1,
  });

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.status) params.set('status', filters.status);
      params.set('page', String(filters.page));
      params.set('limit', '10');

      const res = await apiRequest(`/campaigns?${params.toString()}`);
      setCampaigns(res.data?.campaigns || []);
      setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load campaigns.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const handleCreate = async (payload) => {
    await apiRequest('/campaigns', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setShowForm(false);
    setSuccess('Campaign created successfully.');
    fetchCampaigns();
  };

  const statusVariant = (status) => {
    if (status === 'Active') return 'success';
    if (status === 'Completed') return 'neutral';
    return 'warning';
  };

  const controlStyle = {
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.875rem',
  };

  return (
    <div>
      <PageHeader
        title="Campaigns"
        subtitle="Account-based marketing campaigns and target account selection"
        actions={
          canManage && (
            <Button onClick={() => setShowForm((prev) => !prev)}>
              {showForm ? 'Close Form' : 'New Campaign'}
            </Button>
          )
        }
      />

      {error && <AlertMessage type="error" message={error} />}
      {success && <AlertMessage type="success" message={success} />}

      {showForm && canManage && (
        <div style={{ marginBottom: '1.5rem' }}>
          <CampaignForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            submitLabel="Create Campaign"
          />
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search campaigns..."
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
          style={{ ...controlStyle, flex: '1 1 220px' }}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          style={controlStyle}
        >
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading campaigns..." />
      ) : campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns found"
          description="Create a marketing campaign to target high-intent accounts."
        />
      ) : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9375rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Start Date</th>
                <th style={{ padding: '0.75rem' }}>End Date</th>
                <th style={{ padding: '0.75rem' }}>Created By</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((camp) => (
                <tr key={camp._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                    <Link to={`/campaigns/${camp._id}`}>{camp.name}</Link>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <Badge variant={statusVariant(camp.status)}>{camp.status}</Badge>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {camp.startDate ? new Date(camp.startDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {camp.endDate ? new Date(camp.endDate).toLocaleDateString() : '—'}
                  </td>
                  <td style={{ padding: '0.75rem' }}>{camp.createdBy?.name || '—'}</td>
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
                variant="secondary"
                disabled={pagination.page <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </Button>
              <Button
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
