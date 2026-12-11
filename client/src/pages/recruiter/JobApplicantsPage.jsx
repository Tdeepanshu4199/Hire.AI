import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, GitCompare, Users } from 'lucide-react';
import { fetchJobApplicants } from '../../api/applicationApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function JobApplicantsPage() {
  const { jobId } = useParams();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadApplicants = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchJobApplicants(jobId);
      setJob(data.job);
      setApplications(data.applications);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadApplicants();
  }, [loadApplicants]);

  const toggleSelect = (appId) => {
    setSelectedIds((prev) => {
      if (prev.includes(appId)) {
        return prev.filter((id) => id !== appId);
      }
      if (prev.length >= 4) {
        showToast('You can compare up to 4 candidates at a time.', 'info');
        return prev;
      }
      return [...prev, appId];
    });
  };

  const handleCompare = () => {
    if (selectedIds.length < 2) {
      showToast('Select at least 2 applicants to compare.', 'info');
      return;
    }
    navigate(`/recruiter/jobs/${jobId}/compare?ids=${selectedIds.join(',')}`);
  };

  const filtered = statusFilter
    ? applications.filter((a) => a.status === statusFilter)
    : applications;

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading job applicants..." />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorBanner title="Cannot load applicants" message={error} onRetry={loadApplicants} />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/recruiter/jobs"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Job Openings
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{job?.title} — Applicants</h1>
          <p className="text-sm text-slate-400 mt-1">
            {job?.company} • {applications.length} total applicant
            {applications.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border-subtle bg-surface px-3 py-2 text-xs text-slate-200"
          >
            <option value="">All Statuses</option>
            <option value="applied">Applied</option>
            <option value="in_assessment">In Assessment</option>
            <option value="under_review">Under Review</option>
            <option value="shortlisted">Shortlisted</option>
            <option value="rejected">Rejected</option>
            <option value="hired">Hired</option>
          </select>

          <button
            type="button"
            onClick={handleCompare}
            disabled={selectedIds.length < 2}
            className="inline-flex items-center gap-2 rounded-xl bg-accent-violet hover:bg-violet-600 px-4 py-2 text-xs font-medium text-white disabled:opacity-40"
          >
            <GitCompare className="w-4 h-4" />
            Compare ({selectedIds.length}/4)
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants found"
          description="Applicants who apply to this role will appear here with their skill match and assessment scores."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((app) => {
            const isChecked = selectedIds.includes(app._id);
            return (
              <div
                key={app._id}
                className={`rounded-2xl border p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
                  isChecked
                    ? 'border-accent-violet bg-elevated'
                    : 'border-border-subtle bg-surface'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(app._id)}
                    className="mt-1 h-4 w-4 rounded border-border-subtle bg-canvas accent-accent-violet"
                    aria-label={`Select ${app.candidateId?.name} for comparison`}
                  />

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold text-white">
                        {app.candidateId?.name}
                      </p>
                      <StatusBadge tone="violet">{app.status}</StatusBadge>
                    </div>
                    <p className="text-xs text-slate-400">
                      {app.candidateId?.email} • Resume: {app.resumeId?.originalFileName}
                    </p>
                    <p className="text-xs text-slate-500">
                      Matched Skills:{' '}
                      {app.matchSnapshot?.matchedSkills?.slice(0, 5).join(', ') || 'None'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <StatusBadge tone="info">
                    Match: {app.matchSnapshot?.matchScore ?? 0}%
                  </StatusBadge>
                  {app.latestReportId?.scores?.overall !== undefined && (
                    <StatusBadge tone="success">
                      Report: {app.latestReportId.scores.overall}/100
                    </StatusBadge>
                  )}

                  <Link
                    to={`/recruiter/applications/${app._id}`}
                    className="rounded-xl bg-accent-blue hover:bg-accent-blueHover px-4 py-2 text-xs font-medium text-white"
                  >
                    Review Report &amp; Decide
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
