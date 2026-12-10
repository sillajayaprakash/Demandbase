import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { CompanyForm } from '../components/companies/CompanyForm';

export function CompanyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const canEdit = user && user.role !== 'Marketing Manager';
  const canArchive = user && (user.role === 'Admin' || user.role === 'Sales Manager');

  const [company, setCompany] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);

  const fetchCompany = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/companies/${id}`);
      setCompany(res.data?.company || null);
    } catch (err) {
      setError(err.message || 'Failed to load company details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCompany();
    apiRequest(`/activities?companyId=${id}&limit=10`)
      .then((res) => setActivities(res.data?.activities || []))
      .catch(() => setActivities([]));
  }, [fetchCompany, id]);

  const handleUpdate = async (payload) => {
    const res = await apiRequest(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setCompany(res.data?.company || null);
    setEditing(false);
    setSuccess('Company updated successfully.');
  };

  const handleArchive = async () => {
    if (!window.confirm('Archive this company (sets status to Inactive)?')) return;
    try {
      await apiRequest(`/companies/${id}`, { method: 'DELETE' });
      navigate('/companies', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to archive company.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading company..." />;
  if (error && !company) {
    return (
      <div>
        <AlertMessage variant="error" message={error} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/companies">← Back to Companies</Link>
        </div>
      </div>
    );
  }
  if (!company) return null;

  return (
    <div>
      <PageHeader
        title={company.name}
        subtitle={company.industry || 'Target Account'}
        actions={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/companies">
              <Button type="button" variant="secondary">Back</Button>
            </Link>
            {canEdit && (
              <Button type="button" onClick={() => setEditing((prev) => !prev)}>
                {editing ? 'Cancel Edit' : 'Edit'}
              </Button>
            )}
            {canArchive && company.status !== 'Inactive' && (
              <Button type="button" variant="secondary" onClick={handleArchive}>
                Archive
              </Button>
            )}
          </div>
        }
      />

      {success && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="success" message={success} />
        </div>
      )}
      {error && (
        <div style={{ marginBottom: '1rem' }}>
          <AlertMessage variant="error" message={error} />
        </div>
      )}

      {editing ? (
        <div className="card">
          <CompanyForm
            initialValues={company}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            submitLabel="Update Company"
          />
        </div>
      ) : (
        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div><strong>Website:</strong> {company.website || '—'}</div>
          <div><strong>Industry:</strong> {company.industry || '—'}</div>
          <div><strong>Location:</strong> {company.location || '—'}</div>
          <div><strong>Company Size:</strong> {company.companySize || '—'}</div>
          <div><strong>Employees:</strong> {company.employeeCount ?? '—'}</div>
          <div>
            <strong>Annual Revenue:</strong>{' '}
            {company.annualRevenue !== undefined && company.annualRevenue !== null
              ? `$${Number(company.annualRevenue).toLocaleString()}`
              : '—'}
          </div>
          <div><strong>Status:</strong> <Badge label={company.status} /></div>
          <div><strong>Intent Score:</strong> {company.intentScore ?? 0} ({company.intentCategory || 'Low'})</div>
          <div><strong>Assigned To:</strong> {company.assignedTo ? `${company.assignedTo.name} (${company.assignedTo.email})` : 'Unassigned'}</div>
          <div><strong>Created:</strong> {company.createdAt ? new Date(company.createdAt).toLocaleDateString() : '—'}</div>
        </div>
      )}

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', marginBottom: '0.75rem' }}>Recent Website Activity</h2>
        {activities.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            No tracked website activity for this company yet.
          </p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {activities.map((act) => (
              <li key={act._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                <span>
                  <Badge label={act.eventType} /> <span style={{ marginLeft: '0.5rem' }}>{act.page}</span>
                </span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
                  {new Date(act.occurredAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
