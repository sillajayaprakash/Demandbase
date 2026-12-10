import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { Button } from '../components/common/Button';
import { LoadingSpinner } from '../components/feedback/LoadingSpinner';
import { AlertMessage } from '../components/feedback/AlertMessage';
import { ContactForm } from '../components/contacts/ContactForm';

export function ContactDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = user && user.role !== 'Marketing Manager';

  const [contact, setContact] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);

  const fetchContact = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/contacts/${id}`);
      setContact(res.data?.contact || null);
    } catch (err) {
      setError(err.message || 'Failed to load contact.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchContact();
    apiRequest('/companies?limit=100')
      .then((res) => setCompanies(res.data?.companies || []))
      .catch(() => {});
  }, [fetchContact]);

  const handleUpdate = async (payload) => {
    const res = await apiRequest(`/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    setContact(res.data?.contact || null);
    setEditing(false);
    setSuccess('Contact updated successfully.');
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this contact?')) return;
    try {
      await apiRequest(`/contacts/${id}`, { method: 'DELETE' });
      navigate('/contacts', { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to delete contact.');
    }
  };

  if (loading) return <LoadingSpinner label="Loading contact..." />;
  if (error && !contact) {
    return (
      <div>
        <AlertMessage variant="error" message={error} />
        <div style={{ marginTop: '1rem' }}>
          <Link to="/contacts">← Back to Contacts</Link>
        </div>
      </div>
    );
  }
  if (!contact) return null;

  return (
    <div>
      <PageHeader
        title={`${contact.firstName} ${contact.lastName}`}
        subtitle={contact.designation || 'Contact'}
        actions={
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link to="/contacts">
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
          <ContactForm
            initialValues={contact}
            companies={companies}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(false)}
            submitLabel="Update Contact"
          />
        </div>
      ) : (
        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <div><strong>Email:</strong> {contact.email || '—'}</div>
          <div><strong>Phone:</strong> {contact.phone || '—'}</div>
          <div><strong>Designation:</strong> {contact.designation || '—'}</div>
          <div><strong>Company:</strong> {contact.companyId?.name || '—'}</div>
        </div>
      )}
    </div>
  );
}
