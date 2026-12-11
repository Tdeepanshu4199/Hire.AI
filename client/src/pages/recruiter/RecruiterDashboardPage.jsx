import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Plus, ShieldCheck, Users } from 'lucide-react';
import { fetchJobs } from '../../api/jobApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function RecruiterDashboardPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchJobs();
      setJobs(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const openJobs = jobs.filter((j) => j.status === 'open').length;
  const totalApplicants = jobs.reduce((sum, j) => sum + (j.applicantCount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Recruiter Workspace — {user?.company || 'Your Organization'}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Signed in as {user?.name} • Manage openings, review candidate evidence, and
            compare applicants.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-violet hover:bg-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-violetGlow"
        >
          <Plus className="w-4 h-4" />
          New Job Opening
        </Link>
      </div>

      {error && <ErrorBanner title="Dashboard Error" message={error} onRetry={loadJobs} />}

      {loading ? (
        <div className="py-12 flex justify-center">
          <Spinner size="lg" label="Loading recruiter pipeline..." />
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Open Roles</span>
                <Briefcase className="w-4 h-4 text-accent-violet" />
              </div>
              <p className="text-2xl font-bold text-white">{openJobs}</p>
              <p className="text-xs text-slate-500">{jobs.length} total openings created</p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Total Applicants</span>
                <Users className="w-4 h-4 text-accent-blue" />
              </div>
              <p className="text-2xl font-bold text-white">{totalApplicants}</p>
              <p className="text-xs text-slate-500">Across all published jobs</p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Governance Mode</span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-lg font-semibold text-white">Human-Reviewed</p>
              <p className="text-xs text-slate-500">
                All final decisions require explicit human rationale
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">Active Job Pipelines</h2>
              <Link
                to="/recruiter/jobs"
                className="text-xs font-medium text-accent-violet hover:underline"
              >
                Manage All Jobs
              </Link>
            </div>

            {jobs.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No job openings yet"
                description="Create a job opening with required skills to start evaluating candidates."
                action={
                  <Link
                    to="/recruiter/jobs/new"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-accent-violet px-4 py-2 text-xs font-medium text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create Job
                  </Link>
                }
              />
            ) : (
              <div className="space-y-3">
                {jobs.slice(0, 6).map((job) => (
                  <div
                    key={job._id}
                    className="rounded-xl border border-border-subtle bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-white">{job.title}</p>
                        <StatusBadge
                          tone={job.status === 'open' ? 'success' : 'neutral'}
                          dot
                        >
                          {job.status}
                        </StatusBadge>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {job.location} • {job.experienceLevel} • {job.applicantCount}{' '}
                        applicant{job.applicantCount === 1 ? '' : 's'}
                      </p>
                    </div>

                    <Link
                      to={`/recruiter/jobs/${job._id}/applicants`}
                      className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-elevated hover:border-accent-violet px-4 py-2 text-xs font-medium text-white shrink-0"
                    >
                      View Applicants &amp; Compare
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
