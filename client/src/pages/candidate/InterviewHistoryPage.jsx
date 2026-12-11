import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, Play, MessageSquareCode, Clock } from 'lucide-react';
import {
  fetchInterviews,
  startInterviewSession,
} from '../../api/interviewApi.js';
import { fetchMyApplications } from '../../api/applicationApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function InterviewHistoryPage() {
  const { profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState({
    targetRole: profile?.targetRole || 'Full-Stack JavaScript Engineer',
    mode: 'technical',
    difficulty: 'mid',
    maxQuestions: 5,
    applicationId: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [intData, appData] = await Promise.all([
        fetchInterviews(),
        fetchMyApplications(),
      ]);
      setInterviews(intData);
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

  const handleStart = async (e) => {
    e.preventDefault();
    setStarting(true);
    setError(null);

    const linkedApp = applications.find((a) => a._id === form.applicationId);

    try {
      const created = await startInterviewSession({
        targetRole: form.targetRole,
        mode: form.mode,
        difficulty: form.difficulty,
        maxQuestions: Number(form.maxQuestions),
        applicationId: linkedApp?._id || null,
        jobId: linkedApp?.jobId?._id || null,
      });
      showToast('Interview session started.', 'success');
      navigate(`/candidate/interviews/${created._id}/studio`);
    } catch (err) {
      setError(err.message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">AI Interview Sessions</h1>
        <p className="text-sm text-slate-400 mt-1">
          Launch structured Technical, HR, or Mixed interviews with adaptive follow-up
          probing and browser voice support.
        </p>
      </div>

      {/* Session Launcher */}
      <form
        onSubmit={handleStart}
        className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <Mic className="w-4 h-4 text-accent-blue" />
          Configure New Interview Session
        </h2>

        {error && <ErrorBanner title="Interview Error" message={error} />}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Target Role</label>
            <input
              type="text"
              required
              minLength={2}
              value={form.targetRole}
              onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white focus:border-accent-blue focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Mode</label>
            <select
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
            >
              <option value="technical">Technical</option>
              <option value="hr">HR / Behavioral</option>
              <option value="mixed">Mixed (Tech + HR)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">Difficulty</label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
            >
              <option value="entry">Entry</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Questions ({form.maxQuestions})
            </label>
            <select
              value={form.maxQuestions}
              onChange={(e) => setForm({ ...form, maxQuestions: Number(e.target.value) })}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
            >
              <option value={3}>3 Questions</option>
              <option value={5}>5 Questions</option>
              <option value={8}>8 Questions</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
          <div className="flex-1 max-w-md space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Link to Job Application (Optional)
            </label>
            <select
              value={form.applicationId}
              onChange={(e) => {
                const appId = e.target.value;
                const matchedApp = applications.find((a) => a._id === appId);
                setForm((prev) => ({
                  ...prev,
                  applicationId: appId,
                  targetRole: matchedApp?.jobId?.title || prev.targetRole,
                }));
              }}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-slate-200"
            >
              <option value="">Standalone Role Practice</option>
              {applications.map((app) => (
                <option key={app._id} value={app._id}>
                  {app.jobId?.title} — {app.jobId?.company}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={starting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white shadow-glow disabled:opacity-60"
          >
            <Play className="w-4 h-4" />
            {starting ? 'Preparing Session...' : 'Start Interview Studio'}
          </button>
        </div>
      </form>

      {/* History */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Interview History</h2>

        {loading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="lg" label="Loading interview sessions..." />
          </div>
        ) : interviews.length === 0 ? (
          <EmptyState
            icon={MessageSquareCode}
            title="No interview sessions yet"
            description="Launch your first Technical or HR interview above to receive turn-by-turn feedback."
          />
        ) : (
          <div className="space-y-3">
            {interviews.map((item) => {
              const answeredTurns = item.turns.filter(
                (t) => t.aiEvaluation?.score !== null && t.aiEvaluation?.score !== undefined
              );
              const avgScore = answeredTurns.length
                ? (
                    answeredTurns.reduce((s, t) => s + t.aiEvaluation.score, 0) /
                    answeredTurns.length
                  ).toFixed(1)
                : null;

              return (
                <div
                  key={item._id}
                  className="rounded-xl border border-border-subtle bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">{item.targetRole}</p>
                      <StatusBadge tone="info">{item.mode}</StatusBadge>
                      <StatusBadge
                        tone={item.status === 'completed' ? 'success' : 'warning'}
                        dot
                      >
                        {item.status}
                      </StatusBadge>
                    </div>
                    <p className="text-xs text-slate-400 flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5" />
                      {new Date(item.createdAt).toLocaleString()} • {answeredTurns.length}/
                      {item.maxQuestions} turns answered
                      {avgScore ? ` • Avg Score: ${avgScore}/10` : ''}
                    </p>
                  </div>

                  <Link
                    to={`/candidate/interviews/${item._id}/studio`}
                    className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-elevated hover:border-accent-blue px-4 py-2 text-xs font-medium text-white shrink-0"
                  >
                    {item.status === 'in_progress' ? 'Resume Studio' : 'Review Transcript'}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
