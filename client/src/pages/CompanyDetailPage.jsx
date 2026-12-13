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
  const [intentData, setIntentData] = useState(null);
  const [intentLoading, setIntentLoading] = useState(true);
  const [intentError, setIntentError] = useState('');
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

    setIntentLoading(true);
    setIntentError('');
    apiRequest(`/companies/${id}/intent`)
      .then((res) => setIntentData(res.data?.intent || null))
      .catch((err) => setIntentError(err.message || 'Failed to load intent breakdown.'))
      .finally(() => setIntentLoading(false));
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
          <div>
            <strong>Intent Score:</strong>{' '}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
              <span>{company.intentScore ?? 0} / 100</span>
              <Badge
                variant={
                  company.intentCategory === 'High'
                    ? 'success'
                    : company.intentCategory === 'Medium'
                    ? 'warning'
                    : 'neutral'
                }
              >
                {company.intentCategory || 'Low'}
              </Badge>
            </span>
          </div>
          <div><strong>Assigned To:</strong> {company.assignedTo ? `${company.assignedTo.name} (${company.assignedTo.email})` : 'Unassigned'}</div>
          <div><strong>Created:</strong> {company.createdAt ? new Date(company.createdAt).toLocaleDateString() : '—'}</div>
        </div>
      )}

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h2 style={{ fontSize: '1.125rem', margin: 0 }}>Intent Scoring Breakdown</h2>
          {intentData && (
            <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              Total: {intentData.intentScore} / 100 ({intentData.eligibleActivityCount} eligible activities)
            </span>
          )}
        </div>
        {intentLoading ? (
          <LoadingSpinner label="Loading intent breakdown..." />
        ) : intentError ? (
          <AlertMessage type="error" message={intentError} />
        ) : !intentData || !intentData.breakdown?.length ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            No intent scoring data available.
          </p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem 0' }}>Activity</th>
                <th style={{ padding: '0.5rem 0' }}>Weight</th>
                <th style={{ padding: '0.5rem 0' }}>Count</th>
                <th style={{ padding: '0.5rem 0', textAlign: 'right' }}>Points</th>
              </tr>
            </thead>
            <tbody>
              {intentData.breakdown.map((item) => (
                <tr key={item.key} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.5rem 0' }}>{item.label}</td>
                  <td style={{ padding: '0.5rem 0' }}>+{item.weight}</td>
                  <td style={{ padding: '0.5rem 0' }}>{item.count}</td>
                  <td style={{ padding: '0.5rem 0', textAlign: 'right', fontWeight: item.points > 0 ? 600 : 400 }}>
                    {item.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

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
