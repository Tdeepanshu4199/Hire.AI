import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, BarChart3, PlusCircle } from 'lucide-react';
import { fetchAssessments } from '../../api/assessmentApi.js';
import { fetchInterviews } from '../../api/interviewApi.js';
import { fetchMyReports, synthesizeReport } from '../../api/reportApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function ReportsListPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [reports, setReports] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [interviewId, setInterviewId] = useState('');
  const [assessmentId, setAssessmentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [synthesizing, setSynthesizing] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [repData, intData, assData] = await Promise.all([
        fetchMyReports(),
        fetchInterviews(),
        fetchAssessments(),
      ]);
      setReports(repData);
      setInterviews(intData);
      setAssessments(assData);
      if (intData[0]?._id) setInterviewId(intData[0]._id);
      if (assData[0]?._id) setAssessmentId(assData[0]._id);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSynthesize = async (e) => {
    e.preventDefault();
    if (!interviewId && !assessmentId) {
      showToast('Select at least one interview or assessment.', 'error');
      return;
    }

    setSynthesizing(true);
    setError(null);
    try {
      const report = await synthesizeReport({
        interviewId: interviewId || null,
        assessmentId: assessmentId || null,
      });
      showToast('Performance evaluation report generated.', 'success');
      navigate(`/candidate/reports/${report._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSynthesizing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Performance Reports &amp; Insights</h1>
        <p className="text-sm text-slate-400 mt-1">
          Synthesize evidence-backed reports combining your AI interviews and JavaScript
          coding assessments.
        </p>
      </div>

      {/* Report Synthesizer */}
      <form
        onSubmit={handleSynthesize}
        className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-accent-violet" />
          Generate Evaluation Report
        </h2>

        {error && <ErrorBanner title="Report Error" message={error} />}

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Interview Session (Optional)
            </label>
            <select
              value={interviewId}
              onChange={(e) => setInterviewId(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2.5 text-sm text-white"
            >
              <option value="">None</option>
              {interviews.map((i) => (
                <option key={i._id} value={i._id}>
                  {i.targetRole} ({i.mode}) — {new Date(i.createdAt).toLocaleDateString()}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Coding / Debugging Assessment (Optional)
            </label>
            <select
              value={assessmentId}
              onChange={(e) => setAssessmentId(e.target.value)}
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2.5 text-sm text-white"
            >
              <option value="">None</option>
              {assessments.map((a) => (
                <option key={a._id} value={a._id}>
                  {a.title} ({a.type}) — {a.status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={synthesizing || (!interviewId && !assessmentId)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-violet hover:bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-violetGlow disabled:opacity-50"
          >
            <BarChart3 className="w-4 h-4" />
            {synthesizing ? 'Synthesizing Report...' : 'Generate Report'}
          </button>
        </div>
      </form>

      {/* Reports List */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-white">Saved Reports ({reports.length})</h2>
        {loading ? (
          <div className="py-12 flex justify-center">
            <Spinner size="lg" label="Loading evaluation reports..." />
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={Award}
            title="No evaluation reports yet"
            description="Complete an interview session or JavaScript assessment, then synthesize your report above."
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {reports.map((rep) => (
              <div
                key={rep._id}
                className="rounded-2xl border border-border-subtle bg-surface p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white">
                      {rep.targetRole}
                    </h3>
                    <StatusBadge tone="info">Overall: {rep.scores?.overall}/100</StatusBadge>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge tone="violet">{rep.reportType}</StatusBadge>
                    <StatusBadge
                      tone={
                        rep.humanReview?.status === 'reviewed'
                          ? 'success'
                          : rep.humanReview?.status === 'overridden'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {rep.humanReview?.status || 'pending_review'}
                    </StatusBadge>
                  </div>

                  <p className="text-xs text-slate-400">
                    Generated {new Date(rep.createdAt).toLocaleString()}
                  </p>
                </div>

                <Link
                  to={`/candidate/reports/${rep._id}`}
                  className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-elevated hover:border-accent-blue px-4 py-2 text-xs font-medium text-white"
                >
                  Inspect Full Report &amp; Evidence
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
