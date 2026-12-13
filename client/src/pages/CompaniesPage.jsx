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
import { CompanyForm } from '../components/companies/CompanyForm';

export function CompaniesPage() {
  const { user } = useAuth();
  const canCreate = user && user.role !== 'Marketing Manager';

  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    industry: '',
    location: '',
    companySize: '',
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
  });

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(filters.page));
      params.set('limit', '10');
      params.set('sortBy', filters.sortBy);
      params.set('sortOrder', filters.sortOrder);
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.industry.trim()) params.set('industry', filters.industry.trim());
      if (filters.location.trim()) params.set('location', filters.location.trim());
      if (filters.companySize) params.set('companySize', filters.companySize);
      if (filters.status) params.set('status', filters.status);

      const res = await apiRequest(`/companies?${params.toString()}`);
      setCompanies(res.data?.companies || []);
      setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load companies.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({ ...prev, [field]: e.target.value, page: 1 }));
  };

  const handleCreate = async (payload) => {
    await apiRequest('/companies', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setShowCreateForm(false);
    setSuccess('Company created successfully.');
    fetchCompanies();
  };

  const controlStyle = {
    padding: '0.5rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
  };

  return (
    <div>
      <PageHeader
        title="Companies"
        subtitle="Target accounts, search, filters, and intent scores"
        actions={
          canCreate && (
            <Button type="button" onClick={() => setShowCreateForm((prev) => !prev)}>
              {showCreateForm ? 'Close Form' : '+ Add Company'}
            </Button>
          )
        }
      />

      {success && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="success" message={success} />
        </div>
      )}

      {showCreateForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>New Company</h2>
          <CompanyForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreateForm(false)}
            submitLabel="Create Company"
          />
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem' }}>
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.search}
            onChange={handleFilterChange('search')}
            style={controlStyle}
          />
          <input
            type="text"
            placeholder="Filter industry..."
            value={filters.industry}
            onChange={handleFilterChange('industry')}
            style={controlStyle}
          />
          <input
            type="text"
            placeholder="Filter location..."
            value={filters.location}
            onChange={handleFilterChange('location')}
            style={controlStyle}
          />
          <select value={filters.companySize} onChange={handleFilterChange('companySize')} style={controlStyle}>
            <option value="">All Sizes</option>
            <option value="Small">Small</option>
            <option value="Medium">Medium</option>
            <option value="Large">Large</option>
          </select>
          <select value={filters.status} onChange={handleFilterChange('status')} style={controlStyle}>
            <option value="">All Statuses</option>
            <option value="Prospect">Prospect</option>
            <option value="Customer">Customer</option>
            <option value="Inactive">Inactive</option>
          </select>
          <select value={filters.sortBy} onChange={handleFilterChange('sortBy')} style={controlStyle}>
            <option value="createdAt">Sort: Created</option>
            <option value="intentScore">Sort: Intent Score</option>
            <option value="annualRevenue">Sort: Revenue</option>
            <option value="name">Sort: Name</option>
          </select>
          <select value={filters.sortOrder} onChange={handleFilterChange('sortOrder')} style={controlStyle}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>
      </div>

      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="error" message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Loading companies..." />
      ) : companies.length === 0 ? (
        <EmptyState
          title="No companies found"
          description="Try adjusting your search or filters, or create a new company."
        />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Industry</th>
                <th style={{ padding: '0.75rem' }}>Location</th>
                <th style={{ padding: '0.75rem' }}>Size</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem' }}>Intent</th>
                <th style={{ padding: '0.75rem' }}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((c) => (
                <tr key={c._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                    <Link to={`/companies/${c._id}`}>{c.name}</Link>
                  </td>
                  <td style={{ padding: '0.75rem' }}>{c.industry || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{c.location || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{c.companySize || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <Badge label={c.status} />
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                      <strong>{c.intentScore ?? 0}</strong>
                      <Badge
                        variant={
                          c.intentCategory === 'High'
                            ? 'success'
                            : c.intentCategory === 'Medium'
                            ? 'warning'
                            : 'neutral'
                        }
                      >
                        {c.intentCategory || 'Low'}
                      </Badge>
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    {c.annualRevenue !== undefined && c.annualRevenue !== null
                      ? `$${Number(c.annualRevenue).toLocaleString()}`
                      : '—'}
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
