import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { PageHeader } from '../components/layout/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { EmptyState } from '../components/feedback/EmptyState';

function BarList({ items, labelKey, valueKey, emptyText }) {
  if (!items || items.length === 0) {
    return <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{emptyText}</p>;
  }
  const max = Math.max(1, ...items.map((item) => Number(item[valueKey]) || 0));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      {items.map((item) => {
        const val = Number(item[valueKey]) || 0;
        const pct = Math.round((val / max) * 100);
        return (
          <div key={String(item[labelKey])}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.2rem' }}>
              <span>{item[labelKey]}</span>
              <strong>{val}</strong>
            </div>
            <div style={{ height: '8px', background: 'var(--color-border)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', background: 'var(--color-primary, #2563eb)' }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function DashboardPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchAnalytics = useCallback(async (sDate = startDate, eDate = endDate) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (sDate) params.set('startDate', sDate);
      if (eDate) params.set('endDate', eDate);
      const qs = params.toString();
      const res = await apiRequest(`/analytics/dashboard${qs ? `?${qs}` : ''}`);
      setAnalytics(res.data?.analytics || null);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard analytics.');
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const kpis = analytics?.kpis || {};
  const charts = analytics?.charts || {};
  const tables = analytics?.tables || {};

  return (
    <div>
      <PageHeader
        title="Analytics Dashboard"
        subtitle="Real-time account-based sales and marketing intelligence"
      />

      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <label style={{ fontSize: '0.85rem' }}>
          From:{' '}
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{ padding: '0.4rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
          />
        </label>
        <label style={{ fontSize: '0.85rem' }}>
          To:{' '}
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            style={{ padding: '0.4rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}
          />
        </label>
        <Button onClick={() => fetchAnalytics(startDate, endDate)}>Apply</Button>
        {(startDate || endDate) && (
          <Button
            variant="secondary"
            onClick={() => {
              setStartDate('');
              setEndDate('');
              fetchAnalytics('', '');
            }}
          >
            Reset
          </Button>
        )}
      </div>

      {error && <AlertMessage type="error" message={error} />}

      {loading ? (
        <LoadingSpinner label="Loading analytics..." />
      ) : !analytics ? (
        <EmptyState title="No analytics available" description="Database analytics could not be loaded." />
      ) : (
        <>
          <section className="kpi-grid" aria-label="Key performance indicators">
            <StatCard label="Total Companies" value={kpis.totalCompanies ?? 0} />
            <StatCard label="Total Contacts" value={kpis.totalContacts ?? 0} />
            <StatCard label="Total Leads" value={kpis.totalLeads ?? 0} />
            <StatCard label="High-Intent Companies" value={kpis.highIntentCompanies ?? 0} />
            <StatCard label="Active Campaigns" value={kpis.activeCampaigns ?? 0} />
            <StatCard label="Converted Leads" value={kpis.convertedLeads ?? 0} />
            <StatCard label="Conversion Rate" value={`${kpis.leadConversionRate ?? 0}%`} />
            <StatCard label="Revenue Pipeline" value={`$${Number(kpis.revenuePipeline ?? 0).toLocaleString()}`} />
          </section>

          <div className="dashboard-grid" style={{ marginTop: '1.5rem' }}>
            <section className="card">
              <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Leads by Status</h2>
              <BarList items={charts.leadsByStatus} labelKey="status" valueKey="count" emptyText="No leads recorded." />
            </section>

            <section className="card">
              <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Companies by Industry</h2>
              <BarList items={charts.companiesByIndustry} labelKey="industry" valueKey="count" emptyText="No companies recorded." />
            </section>

            <section className="card">
              <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Monthly Lead Generation</h2>
              <BarList items={charts.monthlyLeadGeneration} labelKey="month" valueKey="count" emptyText="No monthly lead data." />
            </section>

            <section className="card">
              <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Campaign Performance</h2>
              {!charts.campaignPerformance?.length ? (
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No campaigns recorded.</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                      <th style={{ padding: '0.4rem 0' }}>Campaign</th>
                      <th style={{ padding: '0.4rem 0' }}>Accounts</th>
                      <th style={{ padding: '0.4rem 0' }}>Converted</th>
                      <th style={{ padding: '0.4rem 0', textAlign: 'right' }}>Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {charts.campaignPerformance.map((cp) => (
                      <tr key={cp._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '0.4rem 0' }}><Link to={`/campaigns/${cp._id}`}>{cp.name}</Link></td>
                        <td style={{ padding: '0.4rem 0' }}>{cp.targetedCompanies}</td>
                        <td style={{ padding: '0.4rem 0' }}>{cp.convertedLeads}</td>
                        <td style={{ padding: '0.4rem 0', textAlign: 'right' }}>{cp.conversionRate}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>

          <section className="card" style={{ marginTop: '1.5rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>High-Intent Companies</h2>
            {!tables.highIntentCompanies?.length ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No high-intent companies yet.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem 0' }}>Company</th>
                    <th style={{ padding: '0.5rem 0' }}>Industry</th>
                    <th style={{ padding: '0.5rem 0' }}>Location</th>
                    <th style={{ padding: '0.5rem 0' }}>Intent Score</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.highIntentCompanies.map((c) => (
                    <tr key={c._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.5rem 0' }}><Link to={`/companies/${c._id}`}>{c.name}</Link></td>
                      <td style={{ padding: '0.5rem 0' }}>{c.industry || '—'}</td>
                      <td style={{ padding: '0.5rem 0' }}>{c.location || '—'}</td>
                      <td style={{ padding: '0.5rem 0' }}>
                        <Badge variant="success">{c.intentScore} ({c.intentCategory || 'High'})</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="card" style={{ marginTop: '1.5rem' }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1rem' }}>Sales Representative Performance</h2>
            {!tables.salesRepPerformance?.length ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No sales representative data available.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem 0' }}>Representative</th>
                    <th style={{ padding: '0.5rem 0' }}>Leads</th>
                    <th style={{ padding: '0.5rem 0' }}>Converted</th>
                    <th style={{ padding: '0.5rem 0' }}>Rate</th>
                    <th style={{ padding: '0.5rem 0', textAlign: 'right' }}>Pipeline</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.salesRepPerformance.map((rep) => (
                    <tr key={rep._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.5rem 0' }}>{rep.name}</td>
                      <td style={{ padding: '0.5rem 0' }}>{rep.totalLeads}</td>
                      <td style={{ padding: '0.5rem 0' }}>{rep.convertedLeads}</td>
                      <td style={{ padding: '0.5rem 0' }}>{rep.conversionRate}%</td>
                      <td style={{ padding: '0.5rem 0', textAlign: 'right' }}>${Number(rep.pipelineValue).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </div>
  );
}
