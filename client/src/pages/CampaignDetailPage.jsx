import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { StatCard } from '../components/common/StatCard';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { CampaignForm } from '../components/campaigns/CampaignForm';

export function CampaignDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user && (user.role === 'Admin' || user.role === 'Marketing Manager');

  const [campaign, setCampaign] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [metrics, setMetrics] = useState({
    targetedCompanies: 0,
    contacts: 0,
    enquiries: 0,
    convertedLeads: 0,
    conversionRate: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);

  const [matchingCompanies, setMatchingCompanies] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [addingAccounts, setAddingAccounts] = useState(false);

  const fetchCampaign = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/campaigns/${id}`);
      setCampaign(res.data?.campaign || null);
      setAccounts(res.data?.accounts || []);
      if (res.data?.metrics) setMetrics(res.data.metrics);
    } catch (err) {
      setError(err.message || 'Failed to load campaign.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCampaign();
  }, [fetchCampaign]);

  const handleUpdate = async (payload) => {
    await apiRequest(`/campaigns/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setEditing(false);
    setSuccess('Campaign updated successfully.');
    fetchCampaign();
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this campaign and all its account associations?')) return;
    try {
      await apiRequest(`/campaigns/${id}`, { method: 'DELETE' });
      navigate('/campaigns', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to delete campaign.');
    }
  };

  const handlePreviewAudience = async () => {
    setPreviewLoading(true);
    setError('');
    try {
      const res = await apiRequest('/campaigns/audience-preview', {
        method: 'POST',
        body: JSON.stringify(campaign?.targetCriteria || {}),
      });
      setMatchingCompanies(res.data?.companies || []);
      setSelectedIds([]);
    } catch (err) {
      setError(err.message || 'Failed to preview matching companies.');
    } finally {
      setPreviewLoading(false);
    }
  };

  const toggleCompanySelection = (companyId) => {
    setSelectedIds((prev) =>
      prev.includes(companyId) ? prev.filter((item) => item !== companyId) : [...prev, companyId]
    );
  };

  const handleAddSelected = async () => {
    if (selectedIds.length === 0) return;
    setAddingAccounts(true);
    setError('');
    try {
      const res = await apiRequest(`/campaigns/${id}/accounts`, {
        method: 'POST',
        body: JSON.stringify({ companyIds: selectedIds, selectionSource: 'audience_criteria' }),
      });
      setSuccess(
        `Added ${res.data?.addedCount ?? 0} companies (${res.data?.skippedCount ?? 0} already linked).`
      );
      setSelectedIds([]);
      fetchCampaign();
    } catch (err) {
      setError(err.message || 'Failed to add companies to campaign.');
    } finally {
      setAddingAccounts(false);
    }
  };

  const handleRemoveAccount = async (companyId) => {
    try {
      await apiRequest(`/campaigns/${id}/accounts/${companyId}`, { method: 'DELETE' });
      setSuccess('Company removed from campaign.');
      fetchCampaign();
    } catch (err) {
      setError(err.message || 'Failed to remove company.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading campaign..." />;
  if (!campaign) return <AlertMessage type="error" message={error || 'Campaign not found.'} />;

  const associatedIds = new Set(
    accounts.map((acc) => String(acc.companyId?._id || acc.companyId))
  );

  return (
    <div>
      <PageHeader
        title={campaign.name}
        subtitle={campaign.description || 'Account-based marketing campaign'}
        actions={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/campaigns">
              <Button variant="secondary">Back to Campaigns</Button>
            </Link>
            {canManage && (
              <>
                <Button variant="secondary" onClick={() => setEditing((prev) => !prev)}>
                  {editing ? 'Cancel Edit' : 'Edit'}
                </Button>
                <Button variant="danger" onClick={handleDelete}>
                  Delete
                </Button>
              </>
            )}
          </div>
        }
      />

      {error && <AlertMessage type="error" message={error} />}
      {success && <AlertMessage type="success" message={success} />}

      {editing && canManage ? (
        <div style={{ marginBottom: '1.5rem' }}>
          <CampaignForm
            initialData={campaign}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            submitLabel="Update Campaign"
          />
        </div>
      ) : (
        <div className="card" style={{ marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <strong>Status:</strong>{' '}
            <Badge variant={campaign.status === 'Active' ? 'success' : campaign.status === 'Completed' ? 'neutral' : 'warning'}>
              {campaign.status}
            </Badge>
          </div>
          <div><strong>Start Date:</strong> {new Date(campaign.startDate).toLocaleDateString()}</div>
          <div><strong>End Date:</strong> {new Date(campaign.endDate).toLocaleDateString()}</div>
          <div><strong>Created By:</strong> {campaign.createdBy?.name || '—'}</div>
          <div><strong>Industry:</strong> {campaign.targetCriteria?.industry || 'Any'}</div>
          <div><strong>Location:</strong> {campaign.targetCriteria?.location || 'Any'}</div>
          <div><strong>Min Intent Score:</strong> {campaign.targetCriteria?.minIntentScore ?? 'Any'}</div>
          <div>
            <strong>Company Size:</strong>{' '}
            {Array.isArray(campaign.targetCriteria?.companySize)
              ? campaign.targetCriteria.companySize.join(', ')
              : campaign.targetCriteria?.companySize || 'Any'}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <StatCard label="Targeted Companies" value={metrics.targetedCompanies} />
        <StatCard label="Contacts" value={metrics.contacts} />
        <StatCard label="Enquiries" value={metrics.enquiries} />
        <StatCard label="Converted Leads" value={metrics.convertedLeads} />
        <StatCard label="Conversion Rate" value={`${metrics.conversionRate}%`} />
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.125rem', marginBottom: '0.75rem' }}>
          Targeted Companies ({accounts.length})
        </h2>
        {accounts.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            No companies associated with this campaign yet.
          </p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '0.5rem 0' }}>Company</th>
                <th style={{ padding: '0.5rem 0' }}>Industry</th>
                <th style={{ padding: '0.5rem 0' }}>Location</th>
                <th style={{ padding: '0.5rem 0' }}>Intent</th>
                {canManage && <th style={{ padding: '0.5rem 0', textAlign: 'right' }}>Action</th>}
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => {
                const comp = acc.companyId;
                if (!comp) return null;
                return (
                  <tr key={acc._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '0.5rem 0' }}>
                      <Link to={`/companies/${comp._id}`}>{comp.name}</Link>
                    </td>
                    <td style={{ padding: '0.5rem 0' }}>{comp.industry || '—'}</td>
                    <td style={{ padding: '0.5rem 0' }}>{comp.location || '—'}</td>
                    <td style={{ padding: '0.5rem 0' }}>
                      {comp.intentScore ?? 0} ({comp.intentCategory || 'Low'})
                    </td>
                    {canManage && (
                      <td style={{ padding: '0.5rem 0', textAlign: 'right' }}>
                        <Button variant="secondary" onClick={() => handleRemoveAccount(comp._id)}>
                          Remove
                        </Button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {canManage && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <h2 style={{ fontSize: '1.125rem', margin: 0 }}>Audience Matching & Selection</h2>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="secondary" onClick={handlePreviewAudience} disabled={previewLoading}>
                {previewLoading ? 'Finding...' : 'Find Matching Companies'}
              </Button>
              {selectedIds.length > 0 && (
                <Button onClick={handleAddSelected} disabled={addingAccounts}>
                  {addingAccounts ? 'Adding...' : `Add Selected (${selectedIds.length})`}
                </Button>
              )}
            </div>
          </div>

          {matchingCompanies.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              Click &ldquo;Find Matching Companies&rdquo; to query companies matching this campaign&apos;s criteria.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                  <th style={{ padding: '0.5rem 0', width: '2rem' }}></th>
                  <th style={{ padding: '0.5rem 0' }}>Company</th>
                  <th style={{ padding: '0.5rem 0' }}>Industry</th>
                  <th style={{ padding: '0.5rem 0' }}>Location</th>
                  <th style={{ padding: '0.5rem 0' }}>Size</th>
                  <th style={{ padding: '0.5rem 0' }}>Intent</th>
                </tr>
              </thead>
              <tbody>
                {matchingCompanies.map((comp) => {
                  const alreadyLinked = associatedIds.has(String(comp._id));
                  return (
                    <tr key={comp._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.5rem 0' }}>
                        <input
                          type="checkbox"
                          disabled={alreadyLinked}
                          checked={alreadyLinked || selectedIds.includes(comp._id)}
                          onChange={() => toggleCompanySelection(comp._id)}
                        />
                      </td>
                      <td style={{ padding: '0.5rem 0' }}>
                        {comp.name} {alreadyLinked && <Badge variant="neutral">Linked</Badge>}
                      </td>
                      <td style={{ padding: '0.5rem 0' }}>{comp.industry || '—'}</td>
                      <td style={{ padding: '0.5rem 0' }}>{comp.location || '—'}</td>
                      <td style={{ padding: '0.5rem 0' }}>{comp.companySize || '—'}</td>
                      <td style={{ padding: '0.5rem 0' }}>{comp.intentScore ?? 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
