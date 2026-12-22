import { AlertCircle, Inbox, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ message = 'Loading...' }) {
  return (
    <div className="state-box">
      <Loader2 size={34} className="spin state-icon loading" />
      <p className="state-text">{message}</p>
    </div>
  );
}

export function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="state-box error-box">
      <AlertCircle size={34} className="state-icon error" />
      <p className="state-text">{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw size={16} />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="state-box">
      <Inbox size={38} className="state-icon empty" />
      <h3 className="empty-title">{title}</h3>
      {description && <p className="state-text">{description}</p>}
      {action}
    </div>
  );
}
