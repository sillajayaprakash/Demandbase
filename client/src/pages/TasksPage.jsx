import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { EmptyState } from '../components/feedback/EmptyState';

const TASK_STATUSES = ['Pending', 'In Progress', 'Completed', 'Overdue'];

export function TasksPage() {
  const { user } = useAuth();
  const canCreateOrEdit = user && user.role !== 'Marketing Manager';
  const canDelete = user && (user.role === 'Admin' || user.role === 'Sales Manager');

  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [formState, setFormState] = useState({
    title: '',
    description: '',
    dueDate: '',
    status: 'Pending',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (filters.search.trim()) params.set('search', filters.search.trim());
      if (filters.status) params.set('status', filters.status);
      params.set('page', String(filters.page));
      params.set('limit', '10');

      const res = await apiRequest(`/tasks?${params.toString()}`);
      setTasks(res.data?.tasks || []);
      setPagination(res.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (!formState.title.trim() || !formState.dueDate) {
      setError('Title and due date are required.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/tasks', {
        method: 'POST',
        body: JSON.stringify(formState),
      });
      setFormState({ title: '', description: '', dueDate: '', status: 'Pending' });
      setShowForm(false);
      setSuccess('Task created successfully.');
      fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to create task.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkComplete = async (taskId) => {
    try {
      await apiRequest(`/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'Completed' }),
      });
      setSuccess('Task marked as completed.');
      fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to update task.');
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await apiRequest(`/tasks/${taskId}`, { method: 'DELETE' });
      setSuccess('Task deleted.');
      fetchTasks();
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    }
  };

  const statusVariant = (status) => {
    if (status === 'Completed') return 'success';
    if (status === 'Overdue') return 'danger';
    if (status === 'In Progress') return 'warning';
    return 'neutral';
  };

  const controlStyle = {
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-sm)',
    fontSize: '0.875rem',
  };

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="Follow-up tasks, due dates, and sales reminders"
        actions={
          canCreateOrEdit && (
            <Button onClick={() => setShowForm((prev) => !prev)}>
              {showForm ? 'Close Form' : 'New Task'}
            </Button>
          )
        }
      />

      {error && <AlertMessage type="error" message={error} />}
      {success && <AlertMessage type="success" message={success} />}

      {showForm && canCreateOrEdit && (
        <form onSubmit={handleCreate} className="card" style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
            <input
              type="text"
              placeholder="Task title *"
              value={formState.title}
              onChange={(e) => setFormState((p) => ({ ...p, title: e.target.value }))}
              style={controlStyle}
              required
            />
            <input
              type="date"
              value={formState.dueDate}
              onChange={(e) => setFormState((p) => ({ ...p, dueDate: e.target.value }))}
              style={controlStyle}
              required
            />
            <select
              value={formState.status}
              onChange={(e) => setFormState((p) => ({ ...p, status: e.target.value }))}
              style={controlStyle}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <input
            type="text"
            placeholder="Description (optional)"
            value={formState.description}
            onChange={(e) => setFormState((p) => ({ ...p, description: e.target.value }))}
            style={controlStyle}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{submitting ? 'Saving...' : 'Create Task'}</Button>
          </div>
        </form>
      )}

      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
          style={{ ...controlStyle, flex: '1 1 220px' }}
        />
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
          style={controlStyle}
        >
          <option value="">All Statuses</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState title="No tasks found" description="Create a follow-up task to stay on top of your accounts." />
      ) : (
        <div className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9375rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                <th style={{ padding: '0.75rem' }}>Title</th>
                <th style={{ padding: '0.75rem' }}>Assignee</th>
                <th style={{ padding: '0.75rem' }}>Due Date</th>
                <th style={{ padding: '0.75rem' }}>Status</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.75rem', fontWeight: 500 }}>{t.title}</td>
                  <td style={{ padding: '0.75rem' }}>{t.assignedTo?.name || '—'}</td>
                  <td style={{ padding: '0.75rem' }}>{new Date(t.dueDate).toLocaleDateString()}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <Badge variant={statusVariant(t.status)}>{t.status}</Badge>
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                    {canCreateOrEdit && t.status !== 'Completed' && (
                      <Button variant="secondary" onClick={() => handleMarkComplete(t._id)}>Complete</Button>
                    )}
                    {canDelete && (
                      <Button variant="danger" onClick={() => handleDelete(t._id)}>Delete</Button>
                    )}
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
              <Button variant="secondary" disabled={pagination.page <= 1} onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}>
                Previous
              </Button>
              <Button variant="secondary" disabled={pagination.page >= pagination.totalPages} onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}>
                Next
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
