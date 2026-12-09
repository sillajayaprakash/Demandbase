import { Link } from 'react-router-dom';
import { EmptyState } from '../components/feedback/EmptyState';
import { Button } from '../components/common/Button';

export function NotFoundPage() {
  return (
    <div className="card">
      <EmptyState
        title="404 — Page Not Found"
        description="The page you are looking for does not exist."
        action={
          <Link to="/dashboard">
            <Button variant="primary">Back to Dashboard</Button>
          </Link>
        }
      />
    </div>
  );
}
