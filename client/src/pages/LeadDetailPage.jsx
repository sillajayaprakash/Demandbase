import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { LeadForm } from '../components/leads/LeadForm';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Converted', 'Lost'];

export function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = user && user.role !== 'Marketing Manager';

  const [lead, setLead] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);

  const fetchLead = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/leads/${id}`);
      setLead(res.data?.lead || null);
    } catch (err) {
      setError(err.message || 'Failed to load lead.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchLead();
    apiRequest('/companies?limit=100')
      .then((res) => setCompanies(res.data?.companies || []))
      .catch(() => {});
  }, [fetchLead]);

  const handleUpdate = async (payload) => {
    const res = await apiRequest(`/leads/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setLead(res.data?.lead || null);
    setEditing(false);
    setSuccess('Lead updated successfully.');
  };

  const handleStatusChange = async (e) => {
    const status = e.target.value;
    try {
      const res = await apiRequest(`/leads/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setLead(res.data?.lead || null);
      setSuccess('Lead status updated.');
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this lead?')) return;
    try {
      await apiRequest(`/leads/${id}`, { method: 'DELETE' });
      navigate('/leads', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to delete lead.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading lead..." />;
  if (error && !lead) {
    return (
      <div>
        <AlertMessage variant="error" message={error} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/leads">← Back to Leads</Link>
        </div>
      </div>
    );
  }
  if (!lead) return null;

  return (
    <div>
      <PageHeader
        title={lead.title}
        subtitle={lead.companyId?.name || 'Lead'}
        actions={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/leads">
              <Button type="button" variant="secondary">Back</Button>
            </Link>
            {canEdit && (
              <>
                <Button type="button" onClick={() => setEditing((prev) => !prev)}>
                  {editing ? 'Cancel Edit' : 'Edit'}
                </Button>
                <Button type="button" variant="secondary" onClick={handleDelete}>
                  Delete
                </Button>
              </>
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
          <LeadForm
            initialValues={lead}
            companies={companies}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            submitLabel="Update Lead"
          />
        </div>
      ) : (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div><strong>Company:</strong> {lead.companyId?.name || '—'}</div>
            <div>
              <strong>Contact:</strong>{' '}
              {lead.contactId ? `${lead.contactId.firstName} ${lead.contactId.lastName}` : '—'}
            </div>
            <div><strong>Status:</strong> <Badge label={lead.status} /></div>
            <div><strong>Deal Value:</strong> ${Number(lead.value || 0).toLocaleString()}</div>
            <div><strong>Assigned To:</strong> {lead.assignedTo?.name || 'Unassigned'}</div>
            <div>
              <strong>Follow-up Date:</strong>{' '}
              {lead.followUpAt ? new Date(lead.followUpAt).toLocaleDateString() : '—'}
            </div>
          </div>

          {canEdit && (
            <div>
              <label htmlFor="quick-status" style={{ marginRight: '0.5rem', fontWeight: 500 }}>
                Quick Status Update:
              </label>
              <select
                id="quick-status"
                value={lead.status}
                onChange={handleStatusChange}
                style={{ padding: '0.375rem 0.625rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}
              >
                {LEAD_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <strong>Notes:</strong>
            <p style={{ marginTop: '0.25rem', color: 'var(--color-text-muted)' }}>
              {lead.notes || 'No notes recorded.'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
