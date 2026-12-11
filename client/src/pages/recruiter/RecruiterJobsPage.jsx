import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Edit3, Plus, Trash2, Users } from 'lucide-react';
import { deleteJob, fetchJobs, updateJob } from '../../api/jobApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function RecruiterJobsPage() {
  const { showToast } = useToast();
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

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      const updated = await updateJob(job._id, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? updated : j)));
      showToast(`Job status updated to ${nextStatus}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteJob(id);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      showToast('Job opening deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Manage Job Openings</h1>
          <p className="text-sm text-slate-400 mt-1">
            Create role rubrics, define weighted skills, and manage hiring status.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-violet hover:bg-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-violetGlow transition-colors"
        >
          <Plus className="w-4 h-4" />
          Create Job Opening
        </Link>
      </div>

      {error && <ErrorBanner title="Failed to load jobs" message={error} onRetry={loadJobs} />}

      {loading ? (
        <div className="py-16 flex justify-center">
          <Spinner size="lg" label="Loading job openings..." />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No job openings published yet"
          description="Create your first role with required skills and assessment configuration."
          action={
            <Link
              to="/recruiter/jobs/new"
              className="inline-flex items-center gap-2 rounded-xl bg-accent-violet px-4 py-2 text-xs font-medium text-white"
            >
              <Plus className="w-3.5 h-3.5" />
              Create First Job
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="rounded-2xl border border-border-subtle bg-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-lg font-semibold text-white">{job.title}</h2>
                  <StatusBadge
                    tone={
                      job.status === 'open'
                        ? 'success'
                        : job.status === 'draft'
                          ? 'warning'
                          : 'neutral'
                    }
                    dot
                  >
                    {job.status}
                  </StatusBadge>
                  <StatusBadge tone="info">{job.experienceLevel}</StatusBadge>
                </div>

                <p className="text-xs text-slate-400">
                  {job.company} • {job.location} • {job.employmentType}
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {job.requiredSkills?.map((s) => (
                    <StatusBadge key={s.name} tone={s.isMandatory ? 'violet' : 'neutral'}>
                      {s.name} (w:{s.weight})
                    </StatusBadge>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link
                  to={`/recruiter/jobs/${job._id}/applicants`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-elevated hover:border-accent-violet px-3 py-1.5 text-xs text-slate-200"
                >
                  <Users className="w-3.5 h-3.5 text-accent-blue" />
                  {job.applicantCount} Applicants
                </Link>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(job)}
                  className="rounded-lg border border-border-subtle hover:border-border-strong px-3 py-1.5 text-xs font-medium text-slate-200"
                >
                  {job.status === 'open' ? 'Close Role' : 'Reopen Role'}
                </button>

                <Link
                  to={`/recruiter/jobs/${job._id}/edit`}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-subtle hover:border-accent-blue px-3 py-1.5 text-xs text-slate-200"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Edit
                </Link>

                <button
                  type="button"
                  onClick={() => handleDelete(job._id)}
                  className="rounded-lg border border-border-subtle hover:border-rose-500/40 p-1.5 text-slate-400 hover:text-rose-400"
                  aria-label="Delete job"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
