import { PageHeader } from '../components/layout/PageHeader';
import { Badge } from '../components/common/Badge';
import { EmptyState } from '../components/feedback/EmptyState';

export function ModulePlaceholderPage({ title, subtitle, stepHint }) {
  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={<Badge variant="neutral">Placeholder</Badge>}
      />
      <div className="card">
        <EmptyState
          title={`${title} Module`}
          description={`This view is a frontend foundation placeholder. Full functionality and backend API integration will be implemented in ${stepHint}.`}
        />
      </div>
    </div>
  );
}
