export function LoadingSpinner({ label = 'Loading...' }) {
  return (
    <div role="status" aria-live="polite" style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
      <span>{label}</span>
    </div>
  );
}
