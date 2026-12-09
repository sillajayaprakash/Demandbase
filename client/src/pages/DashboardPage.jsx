import { PageHeader } from '../components/layout/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/feedback/EmptyState';
import { AlertMessage } from '../components/feedback/AlertMessage';

export function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Welcome to MarketPulse"
        subtitle="Account-based sales and marketing intelligence overview"
        actions={<Badge variant="info">Frontend Foundation (Placeholder)</Badge>}
      />

      <AlertMessage type="info">
        This dashboard displays layout placeholders. Live database metrics, intent scores, and analytics will be connected in later steps.
      </AlertMessage>

      <section className="kpi-grid" aria-label="Key performance indicators">
        <StatCard label="Target Companies" value="--" hint="Connects in Step 07" />
        <StatCard label="High-Intent Accounts" value="--" hint="Connects in Step 10" />
        <StatCard label="Active Leads" value="--" hint="Connects in Step 08" />
        <StatCard label="Active Campaigns" value="--" hint="Connects in Step 11" />
      </section>

      <div className="dashboard-grid">
        <section className="card" aria-label="Analytics chart placeholder">
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Intent &amp; Pipeline Overview</h2>
          <EmptyState
            title="Chart Placeholder"
            description="Database-driven pipeline and intent distribution charts will be rendered here in Step 13."
          />
        </section>

        <section className="card" aria-label="High-intent accounts placeholder">
          <h2 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>High-Intent Accounts</h2>
          <EmptyState
            title="No Accounts Loaded"
            description="Top accounts ranked by backend buying intent score (0–100) will appear here."
          />
        </section>
      </div>

      <section className="card" aria-label="Recent activity placeholder">
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1rem' }}>Recent Website Activity</h2>
        <EmptyState
          title="No Activity Recorded Yet"
          description="Tracked events from the demonstration ERP website will appear here in Step 09."
        />
      </section>
    </div>
  );
}
