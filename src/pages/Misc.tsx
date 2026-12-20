import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { api } from '../lib/api';
import { Spinner } from '../components/ui';

/** Public page Meta links to after a data-deletion request. */
export function DataDeletionPage() {
  const { code = '' } = useParams();
  const q = useQuery({ queryKey: ['deletion', code], queryFn: () => api.deletionStatus(code), retry: false });
  return (
    <div className="center" style={{ minHeight: '100vh' }}>
      <div className="panel" style={{ maxWidth: 460 }}>
        <h3>Data deletion request</h3>
        {q.isPending && <Spinner />}
        {q.isError && <p className="muted">We couldn't find this confirmation code.</p>}
        {q.data && (
          <ul className="info">
            <li>
              <span>Code</span>
              {q.data.confirmation_code}
            </li>
            <li>
              <span>Status</span>
              {q.data.status === 'COMPLETED' ? 'Completed: all your Meta data was deleted.' : q.data.status}
            </li>
            <li>
              <span>Requested</span>
              {new Date(q.data.requested_at).toLocaleString('en-IN')}
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="center" style={{ minHeight: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ color: 'var(--ink)', marginBottom: 16 }}>Page not found</h1>
        <Link className="btn" to="/dashboard">
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
