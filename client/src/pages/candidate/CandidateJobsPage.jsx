import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Search, Sparkles, CheckCircle2 } from 'lucide-react';
import { fetchJobs } from '../../api/jobApi.js';
import { fetchMyApplications } from '../../api/applicationApi.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function CandidateJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobsData, appsData] = await Promise.all([
        fetchJobs({ search, experienceLevel: level }),
        fetchMyApplications(),
      ]);
      setJobs(jobsData);
      setApplications(appsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, level]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const appliedJobIds = new Set(
    applications.map((a) => a.jobId?._id || a.jobId)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Job Openings &amp; Skill Matching</h1>
          <p className="text-sm text-slate-400 mt-1">
            Compare your active resume against open roles, inspect skill gaps, and apply.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by role, company, or skill..."
            className="w-full rounded-xl border border-border-subtle bg-surface pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
          />
        </div>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-sm text-slate-200 focus:border-accent-blue focus:outline-none"
        >
          <option value="">All Experience Levels</option>
          <option value="entry">Entry</option>
          <option value="mid">Mid</option>
          <option value="senior">Senior</option>
          <option value="lead">Lead</option>
        </select>
      </div>

      {error && <ErrorBanner title="Failed to load jobs" message={error} onRetry={loadData} />}

      {loading ? (
        <div className="py-14 flex justify-center">
          <Spinner size="lg" label="Loading job openings..." />
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No open roles match your filter"
          description="Try clearing your search filter or check back once recruiters publish new openings."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {jobs.map((job) => {
            const alreadyApplied = appliedJobIds.has(job._id);
            return (
              <div
                key={job._id}
                className="rounded-2xl border border-border-subtle bg-surface p-6 flex flex-col justify-between gap-4 hover:border-border-strong transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-white">{job.title}</h2>
                      <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                        <span>{job.company}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {job.location}
                        </span>
                      </p>
                    </div>
                    <StatusBadge tone="info">{job.experienceLevel}</StatusBadge>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {job.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {job.requiredSkills?.slice(0, 6).map((skill) => (
                      <StatusBadge
                        key={skill.name}
                        tone={skill.isMandatory ? 'violet' : 'neutral'}
                      >
                        {skill.name}
                      </StatusBadge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                  <span className="text-[11px] font-mono text-slate-500">
                    {job.applicantCount} applicant{job.applicantCount === 1 ? '' : 's'}
                  </span>
                  {alreadyApplied ? (
                    <StatusBadge tone="success" dot>
                      Applied
                    </StatusBadge>
                  ) : (
                    <Link
                      to={`/candidate/jobs/${job._id}/match`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-4 py-2 text-xs font-medium text-white transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Check Match &amp; Apply
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Candidate Submitted Applications */}
      {applications.length > 0 && (
        <div className="space-y-4 pt-4">
          <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            My Applications ({applications.length})
          </h2>
          <div className="space-y-3">
            {applications.map((app) => (
              <div
                key={app._id}
                className="rounded-xl border border-border-subtle bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    {app.jobId?.title || 'Job Opening'} — {app.jobId?.company}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Resume: {app.resumeId?.originalFileName} • Readiness:{' '}
                    {app.matchSnapshot?.readinessVerdict}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <StatusBadge tone="info">
                    Match: {app.matchSnapshot?.matchScore ?? 0}%
                  </StatusBadge>
                  <StatusBadge tone="violet">{app.status}</StatusBadge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
