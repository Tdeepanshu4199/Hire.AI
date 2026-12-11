import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bug, Code2, Play, Terminal } from 'lucide-react';
import {
  fetchAssessments,
  generateAssessmentTask,
} from '../../api/assessmentApi.js';
import { fetchMyApplications } from '../../api/applicationApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function AssessmentHubPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [assessments, setAssessments] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    type: 'coding',
    difficulty: 'medium',
    targetRole: profile?.targetRole || 'Full-Stack JavaScript Engineer',
    applicationId: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [assData, appData] = await Promise.all([
        fetchAssessments(),
        fetchMyApplications(),
      ]);
      setAssessments(assData);
      setApplications(appData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);

    const linkedApp = applications.find((a) => a._id === form.applicationId);

    try {
      const created = await generateAssessmentTask({
        type: form.type,
        difficulty: form.difficulty,
        targetRole: form.targetRole,
        applicationId: linkedApp?._id || null,
        jobId: linkedApp?.jobId?._id || null,
      });
      showToast('JavaScript assessment ready in isolated workbench.', 'success');
      navigate(`/candidate/assessments/${created._id}/workbench`);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">
          Technical Coding &amp; Debugging Assessments
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Solve practical JavaScript tasks inside an isolated browser Web Worker sandbox
          with a strict 2-second execution timeout.
        </p>
      </div>

      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Terminal className="w-4 h-4 text-accent-blue" />
          Generate JavaScript Assessment
        </h2>

        {error && <ErrorBanner title="Assessment Error" message={error} />}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Challenge Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
            >
              <option value="coding">Coding Challenge</option>
              <option value="debugging">Debugging Challenge</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Difficulty</label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Target Role</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.targetRole}
              onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Application Context
            </label>
            <select
              value={form.applicationId}
              onChange={(e) => setForm({ ...form, applicationId: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-slate-200"
            >
              <option value="">Standalone Practice</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.jobId?.title} — {app.jobId?.company}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white shadow-glow disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            {generating ? 'Generating Task...' : 'Launch Workbench'}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Assessment History</h2>
        {loading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="lg" label="Loading assessments..." />
          </div>
        ) : assessments.length === 0 ? (
          <EmptyState
            icon={Code2}
            title="No assessments started yet"
            description="Generate a coding or debugging challenge above to practice in the browser sandbox."
          />
        ) : (
          <div className="space-y-3">
            {assessments.map((item) => (
              <div
                key={item._id}
                className="rounded-xl border border-border-subtle bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.type === 'debugging' ? (
                      <Bug className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Code2 className="w-4 h-4 text-accent-blue" />
                    )}
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <StatusBadge tone="info">{item.difficulty}</StatusBadge>
                    <StatusBadge
                      tone={item.status === 'evaluated' ? 'success' : 'warning'}
                      dot
                    >
                      {item.status}
                    </StatusBadge>
                  </div>
                  <p className="text-xs text-slate-400">
                    {item.targetRole} • JavaScript
                    {item.evaluation?.overallScore !== null &&
                    item.evaluation?.overallScore !== undefined
                      ? ` • Score: ${item.evaluation.overallScore}/100`
                      : ''}
                  </p>
                </div>

                <Link
                  to={`/candidate/assessments/${item._id}/workbench`}
                  className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-elevated hover:border-accent-blue px-4 py-2 text-xs font-medium text-white shrink-0"
                >
                  {item.status === 'evaluated' ? 'Inspect Submission' : 'Open Workbench'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
