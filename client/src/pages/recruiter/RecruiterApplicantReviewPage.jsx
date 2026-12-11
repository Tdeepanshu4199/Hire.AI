import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import {
  fetchApplicationDetail,
  submitHumanDecision,
} from '../../api/applicationApi.js';
import { fetchReportById, submitReportReview } from '../../api/reportApi.js';
import { CompetencyRadarChart } from '../../components/charts/CompetencyRadarChart.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function RecruiterApplicantReviewPage() {
  const { applicationId } = useParams();
  const { showToast } = useToast();

  const [application, setApplication] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [reviewForm, setReviewForm] = useState({
    status: 'reviewed',
    recruiterComments: '',
    adjustedRecommendation: '',
  });
  const [savingReview, setSavingReview] = useState(false);

  const [decisionForm, setDecisionForm] = useState({
    status: 'under_review',
    recruiterNotes: '',
    rationale: '',
  });
  const [savingDecision, setSavingDecision] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const appData = await fetchApplicationDetail(applicationId);
      setApplication(appData);
      setDecisionForm({
        status: appData.status === 'applied' ? 'under_review' : appData.status,
        recruiterNotes: appData.recruiterNotes || '',
        rationale: appData.humanDecision?.rationale || '',
      });

      if (appData.latestReportId?._id) {
        const repData = await fetchReportById(appData.latestReportId._id);
        setReport(repData);
        setReviewForm({
          status:
            repData.humanReview?.status === 'overridden' ? 'overridden' : 'reviewed',
          recruiterComments: repData.humanReview?.recruiterComments || '',
          adjustedRecommendation: repData.humanReview?.adjustedRecommendation || '',
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReportReview = async (e) => {
    e.preventDefault();
    if (!report?._id) return;
    setSavingReview(true);
    try {
      const updated = await submitReportReview(report._id, reviewForm);
      setReport((prev) => ({ ...prev, humanReview: updated.humanReview }));
      showToast('Human review recorded on evaluation report.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingReview(false);
    }
  };

  const handleDecision = async (e) => {
    e.preventDefault();
    setSavingDecision(true);
    try {
      const updated = await submitHumanDecision(applicationId, decisionForm);
      setApplication((prev) => ({
        ...prev,
        status: updated.status,
        recruiterNotes: updated.recruiterNotes,
        humanDecision: updated.humanDecision,
      }));
      showToast('Candidate application decision saved.', 'success');
    } catch (err) {
      const detail = err.details?.[0]?.message;
      showToast(detail || err.message, 'error');
    } finally {
      setSavingDecision(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading candidate evidence & report..." />
      </div>
    );
  }

  if (error) {
    return <ErrorBanner title="Review Error" message={error} onRetry={loadData} />;
  }

  return (
    <div className="space-y-6">
      <Link
        to={`/recruiter/jobs/${application.jobId?._id}/applicants`}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Applicants
      </Link>

      {/* Candidate Header */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {application.candidateId?.name}
          </h1>
          <p className="text-sm text-slate-400">
            {application.candidateId?.email} • Applying for {application.jobId?.title}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusBadge tone="info">
            Match: {application.matchSnapshot?.matchScore ?? 0}%
          </StatusBadge>
          <StatusBadge tone="violet">{application.status}</StatusBadge>
        </div>
      </div>

      {/* Match & Skill Gaps */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">
            Resume Skill Alignment ({application.resumeId?.originalFileName})
          </h2>
          <p className="text-xs text-slate-400">
            {application.matchSnapshot?.readinessVerdict}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {application.matchSnapshot?.matchedSkills?.map((s) => (
              <StatusBadge key={s} tone="success">
                {s}
              </StatusBadge>
            ))}
            {application.matchSnapshot?.missingSkills?.map((s) => (
              <StatusBadge key={s} tone="warning">
                Missing: {s}
              </StatusBadge>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-3">
          <h2 className="text-sm font-semibold text-white">Parsed Resume Summary</h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            {application.resumeId?.parsedData?.summary || 'No summary extracted.'}
          </p>
        </div>
      </div>

      {/* Evaluation Report + Human Review */}
      {report ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>{report.disclaimer}</p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-2xl border border-border-subtle bg-surface p-6">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-semibold text-white">
                  Assessment Competency Profile
                </h2>
                <StatusBadge tone="info">Overall: {report.scores?.overall}/100</StatusBadge>
              </div>
              <CompetencyRadarChart scores={report.scores} />
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
              <h2 className="text-sm font-semibold text-white">
                Transparent Evidence ({report.evidence?.length || 0})
              </h2>
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {report.evidence?.map((ev, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border-subtle bg-canvas p-3 text-xs space-y-1"
                  >
                    <p className="font-semibold text-white">{ev.claim}</p>
                    {ev.quoteOrSnippet && (
                      <p className="font-mono text-[11px] text-slate-400">
                        {ev.quoteOrSnippet}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Human Review Form */}
          <form
            onSubmit={handleReportReview}
            className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-accent-violet" />
                Human Report Verification
              </h2>
              <StatusBadge
                tone={
                  report.humanReview?.status === 'reviewed'
                    ? 'success'
                    : report.humanReview?.status === 'overridden'
                      ? 'warning'
                      : 'neutral'
                }
              >
                {report.humanReview?.status || 'pending_review'}
              </StatusBadge>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Review Status
                </label>
                <select
                  value={reviewForm.status}
                  onChange={(e) => setReviewForm({ ...reviewForm, status: e.target.value })}
                  className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
                >
                  <option value="reviewed">Reviewed &amp; Verified</option>
                  <option value="overridden">Override AI Assessment Notes</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-slate-300">
                  Adjusted Recommendation (Optional)
                </label>
                <input
                  type="text"
                  value={reviewForm.adjustedRecommendation}
                  onChange={(e) =>
                    setReviewForm({
                      ...reviewForm,
                      adjustedRecommendation: e.target.value,
                    })
                  }
                  placeholder="e.g., Advance to panel interview"
                  className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white"
                />
              </div>
            </div>

            <textarea
              rows={3}
              required
              minLength={5}
              value={reviewForm.recruiterComments}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, recruiterComments: e.target.value })
              }
              placeholder="Document your human observations on the candidate's evidence..."
              className="w-full rounded-xl border border-border-subtle bg-canvas p-3 text-sm text-white"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingReview}
                className="rounded-xl border border-accent-violet/40 bg-accent-violet/20 hover:bg-accent-violet/30 px-4 py-2 text-xs font-medium text-violet-200"
              >
                {savingReview ? 'Saving Review...' : 'Save Human Report Review'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border-subtle bg-surface/50 p-6 text-xs text-slate-400">
          This candidate has not synthesized an Interview/Coding Evaluation Report for this
          application yet. You can still review their resume match and record a pipeline
          decision below.
        </div>
      )}

      {/* Final Human Hiring Decision */}
      <form
        onSubmit={handleDecision}
        className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4"
      >
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Human Hiring Pipeline Decision
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Application Status
            </label>
            <select
              value={decisionForm.status}
              onChange={(e) =>
                setDecisionForm({ ...decisionForm, status: e.target.value })
              }
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3 py-2 text-sm text-white"
            >
              <option value="under_review">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="rejected">Rejected</option>
              <option value="hired">Hired</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-300">
              Private Recruiter Notes
            </label>
            <input
              type="text"
              value={decisionForm.recruiterNotes}
              onChange={(e) =>
                setDecisionForm({ ...decisionForm, recruiterNotes: e.target.value })
              }
              placeholder="Internal hiring team notes..."
              className="w-full rounded-xl border border-border-subtle bg-canvas px-3.5 py-2 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-300">
            Decision Rationale (Required, min 5 characters)
          </label>
          <textarea
            rows={3}
            required
            minLength={5}
            value={decisionForm.rationale}
            onChange={(e) =>
              setDecisionForm({ ...decisionForm, rationale: e.target.value })
            }
            placeholder="Explain the human reasoning behind this status update..."
            className="w-full rounded-xl border border-border-subtle bg-canvas p-3 text-sm text-white"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingDecision}
            className="rounded-xl bg-accent-violet hover:bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-violetGlow disabled:opacity-60"
          >
            {savingDecision ? 'Saving Decision...' : 'Record Human Decision'}
          </button>
        </div>
      </form>
    </div>
  );
}
