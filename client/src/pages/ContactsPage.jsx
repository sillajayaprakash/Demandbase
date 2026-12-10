import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { EmptyState } from '../components/feedback/EmptyState';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { ContactForm } from '../components/contacts/ContactForm';

export function ContactsPage() {
  const { user } = useAuth();
  const canEdit = user && user.role !== 'Marketing Manager';

  const [contacts, setContacts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    companyId: '',
    page: 1,
  });

  useEffect(() => {
    apiRequest('/companies?limit=100')
      .then((res) => setCompanies(res.data?.companies || []))
      .catch(() => {});
  }, []);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      params.set('page', String(filters.page));
      params.set('limit', '10');
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.companyId) params.set('companyId', filters.companyId);

      const res = await apiRequest(`/contacts?${params.toString()}`);
      setContacts(res.data?.contacts || []);
      setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load contacts.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const handleCreate = async (payload) => {
    await apiRequest('/contacts', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setShowCreate(false);
    setSuccess('Contact created successfully.');
    fetchContacts();
  };

  const controlStyle = {
    padding: '0.5rem 0.75rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--color-border)',
  };

  return (
    <div>
      <PageHeader
        title="Contacts"
        subtitle="Decision-makers and stakeholders associated with target companies"
        actions={
          canEdit && (
            <Button type="button" onClick={() => setShowCreate((prev) => !prev)}>
              {showCreate ? 'Close Form' : '+ Add Contact'}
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
          <h2 style={{ marginBottom: '1rem', fontSize: '1.125rem' }}>New Contact</h2>
          <ContactForm
            companies={companies}
            onSubmit={handleCreate}
            onCancel={() => setShowCreate(false)}
            submitLabel="Create Contact"
          />
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
        <input
          type="text"
          placeholder="Search name, email, designation..."
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
          style={controlStyle}
        />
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
        <LoadingSpinner label="Loading contacts..." />
      ) : contacts.length === 0 ? (
        <EmptyState title="No contacts found" description="Add a contact or adjust your filters." />
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                <th style={{ padding: '0.75rem' }}>Name</th>
                <th style={{ padding: '0.75rem' }}>Email</th>
                <th style={{ padding: '0.75rem' }}>Phone</th>
                <th style={{ padding: '0.75rem' }}>Designation</th>
                <th style={{ padding: '0.75rem' }}>Company</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>
                    <Link to={`/contacts/${c._id}`}>
                      {c.firstName} {c.lastName}
                    </Link>
                  </td>
                  <td style={{ padding: '0.75rem' }}>{c.email || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{c.phone || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{c.designation || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{c.companyId?.name || '—'}</td>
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
