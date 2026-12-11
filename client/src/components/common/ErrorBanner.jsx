import { AlertTriangle, RefreshCw } from 'lucide-react';

export function ErrorBanner({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Retry',
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-rose-200">{title}</p>
          {message && <p className="text-xs text-rose-300/80 mt-0.5">{message}</p>}
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-1.5 text-xs font-medium text-rose-200 transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
