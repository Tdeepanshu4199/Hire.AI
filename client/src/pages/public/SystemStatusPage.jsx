import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  RefreshCw,
  Server,
  Shield,
} from 'lucide-react';
import { fetchSystemHealth } from '../../api/healthApi.js';
import { API_BASE_URL } from '../../api/axiosClient.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function SystemStatusPage() {
  const { showToast } = useToast();
  const [health, setHealth] = useState(null);
  const [latencyMs, setLatencyMs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const runCheck = useCallback(
    async (notifyOnSuccess = false) => {
      setLoading(true);
      setError(null);
      const started = performance.now();

      try {
        const data = await fetchSystemHealth();
        setLatencyMs(Math.round(performance.now() - started));
        setHealth(data);
        if (notifyOnSuccess) {
          showToast('Health check completed successfully.', 'success');
        }
      } catch (err) {
        setLatencyMs(null);
        setError(err.message);
        if (notifyOnSuccess) {
          showToast('Health check failed. Is the backend running?', 'error');
        }
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    runCheck(false);
  }, [runCheck]);

  const dbConnected = health?.database?.status === 'connected';

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-accent-blue" />
            <h1 className="text-2xl font-bold text-white">System Diagnostics</h1>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Live verification of frontend-to-backend communication, security headers,
            and MongoDB Atlas status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => runCheck(true)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Re-run Diagnostics
        </button>
      </div>

      {loading && (
        <div className="rounded-2xl border border-border-subtle bg-surface p-10 flex justify-center">
          <Spinner size="lg" label="Querying /api/v1/health..." />
        </div>
      )}

      {!loading && error && (
        <ErrorBanner
          title="Could not connect to HIRE.AI Backend"
          message={`${error} (Target: ${API_BASE_URL}/health)`}
          onRetry={() => runCheck(true)}
        />
      )}

      {!loading && !error && health && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <Server className="w-5 h-5 text-emerald-400" />
                <StatusBadge tone="success" dot>
                  Healthy
                </StatusBadge>
              </div>
              <p className="text-xs text-slate-400 pt-2">API Gateway</p>
              <p className="text-lg font-semibold text-white">{health.service}</p>
              <p className="text-xs font-mono text-slate-500">
                Latency: {latencyMs !== null ? `${latencyMs} ms` : '—'}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <Database className="w-5 h-5 text-accent-blue" />
                <StatusBadge tone={dbConnected ? 'success' : 'warning'} dot>
                  {health.database?.status}
                </StatusBadge>
              </div>
              <p className="text-xs text-slate-400 pt-2">MongoDB Atlas</p>
              <p className="text-lg font-semibold text-white">
                {dbConnected ? 'Cluster Connected' : 'URI Pending'}
              </p>
              <p className="text-xs font-mono text-slate-500">
                Configured: {health.database?.configured ? 'Yes' : 'Not yet'}
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <Shield className="w-5 h-5 text-accent-violet" />
                <StatusBadge tone="info">Phase {health.phase}</StatusBadge>
              </div>
              <p className="text-xs text-slate-400 pt-2">Environment</p>
              <p className="text-lg font-semibold text-white capitalize">
                {health.environment}
              </p>
              <p className="text-xs font-mono text-slate-500 truncate">
                {API_BASE_URL}
              </p>
            </div>
          </div>

          {!dbConnected && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 space-y-2">
              <h2 className="text-sm font-semibold text-amber-200">
                MongoDB Atlas Setup Required Before Phase 2 Persistence
              </h2>
              <p className="text-xs text-amber-200/80 leading-relaxed">
                Copy <code className="font-mono bg-elevated px-1.5 py-0.5 rounded">server/.env.example</code> to{' '}
                <code className="font-mono bg-elevated px-1.5 py-0.5 rounded">server/.env</code> and set{' '}
                <code className="font-mono bg-elevated px-1.5 py-0.5 rounded">MONGO_URI</code> to your MongoDB Atlas connection string, then restart the backend server.
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Raw Health Payload
            </h2>
            <pre className="rounded-xl bg-canvas border border-border-subtle p-4 text-xs font-mono text-slate-300 overflow-x-auto">
              {JSON.stringify(health, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
