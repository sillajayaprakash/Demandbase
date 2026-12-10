import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { EmptyState } from '../components/feedback/EmptyState';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { LeadForm } from '../components/leads/LeadForm';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Converted', 'Lost'];

export function LeadsPage() {
  const { user } = useAuth();
  const canEdit = user && user.role !== 'Marketing Manager';

  const [leads, setLeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    companyId: '',
    page: 1,
  });

  useEffect(() => {
    apiRequest('/companies?limit=100')
      .then((res) => setCompanies(res.data?.companies || []))
      .catch(() => {});
  }, []);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(filters.page));
      params.set('limit', '10');
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.status) params.set('status', filters.status);
      if (filters.companyId) params.set('companyId', filters.companyId);

      const res = await apiRequest(`/leads?${params.toString()}`);
      setLeads(res.data?.leads || []);
      setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load leads.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const handleCreate = async (payload) => {
    await apiRequest('/leads', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setShowCreate(false);
    setSuccess('Lead created successfully.');
    fetchLeads();
  };

  const controlStyle = {
    padding: '0.5rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
  };

  return (
    <div>
      <PageHeader
        title="Leads"
        subtitle="Sales pipeline, representative assignments, and follow-ups"
        actions={
          canEdit && (
            <Button type="button" onClick={() => setShowCreate((prev) => !prev)}>
              {showCreate ? 'Close Form' : '+ Add Lead'}
            </Button>
          )
        }
      />

      {success && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="success" message={success} />
        </div>
      )}

      {showCreate && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>New Lead</h2>
          <LeadForm
            companies={companies}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            submitLabel="Create Lead"
          />
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
        <input
          type="text"
          placeholder="Search title or notes..."
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
          style={controlStyle}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          style={controlStyle}
        >
          <option value="">All Statuses</option>
          {LEAD_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
        <select
          value={filters.companyId}
          onChange={(e) => setFilters((prev) => ({ ...prev, companyId: e.target.value, page: 1 }))}
          style={controlStyle}
        >
          <option value="">All Companies</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="error" message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading leads..." />
      ) : leads.length === 0 ? (
        <EmptyState title="No leads found" description="Create a lead or adjust your filters." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem' }}>Title</th>
                <th style={{ padding: '0.75rem' }}>Company</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Value</th>
                <th style={{ padding: '0.75rem' }}>Assigned To</th>
                <th style={{ padding: '0.75rem' }}>Follow-up</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                    <Link to={`/leads/${l._id}`}>{l.title}</Link>
                  </td>
                  <td style={{ padding: '0.75rem' }}>{l.companyId?.name || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <Badge label={l.status} />
                  </td>
                  <td style={{ padding: '0.75rem' }}>${Number(l.value || 0).toLocaleString()}</td>
                  <td style={{ padding: '0.75rem' }}>{l.assignedTo?.name || 'Unassigned'}</td>
                  <td style={{ padding: '0.75rem' }}>
                    {l.followUpAt ? new Date(l.followUpAt).toLocaleDateString() : '—'}
                  </td>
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
