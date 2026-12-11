import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Send,
  Sparkles,
} from 'lucide-react';
import { fetchJobById } from '../../api/jobApi.js';
import { fetchResumes } from '../../api/resumeApi.js';
import { applyToJob, previewJobMatch } from '../../api/applicationApi.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { EmptyState } from '../../components/common/EmptyState.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function JobMatchPage() {
  const { jobId } = useParams();
  const { profile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [matchResult, setMatchResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState(null);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [jobData, resumesData] = await Promise.all([
        fetchJobById(jobId),
        fetchResumes(),
      ]);
      setJob(jobData);
      setResumes(resumesData);
      const initialResume =
        resumesData.find((r) => r._id === profile?.activeResumeId)?._id ||
        resumesData[0]?._id ||
        '';
      setSelectedResumeId(initialResume);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [jobId, profile?.activeResumeId]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleRunMatch = async () => {
    if (!selectedResumeId) return;
    setMatching(true);
    setError(null);
    try {
      const data = await previewJobMatch({ jobId, resumeId: selectedResumeId });
      setMatchResult(data.match);
    } catch (err) {
      setError(err.message);
    } finally {
      setMatching(false);
    }
  };

  const handleApply = async () => {
    if (!selectedResumeId) return;
    setApplying(true);
    setError(null);
    try {
      await applyToJob({ jobId, resumeId: selectedResumeId });
      showToast('Application submitted with skill-match snapshot.', 'success');
      navigate('/candidate/jobs');
    } catch (err) {
      setError(err.message);
      showToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading job & resume context..." />
      </div>
    );
  }

  if (error && !job) {
    return <ErrorBanner title="Cannot load job" message={error} onRetry={loadInitial} />;
  }

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        to="/candidate/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Job Board
      </Link>

      <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">{job.title}</h1>
            <p className="text-sm text-slate-400">
              {job.company} • {job.location} • {job.experienceLevel}
            </p>
          </div>
          <StatusBadge tone="info">{job.employmentType}</StatusBadge>
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">{job.description}</p>
      </div>

      {error && <ErrorBanner title="Match Error" message={error} />}

      {resumes.length === 0 ? (
        <EmptyState
          title="Upload a resume first"
          description="You need at least one uploaded PDF resume to analyze skill gaps and apply."
          action={
            <Link
              to="/candidate/resumes"
              className="inline-flex rounded-xl bg-accent-blue px-4 py-2 text-xs font-medium text-white"
            >
              Go to Resume Studio
            </Link>
          }
        />
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">
            Select Resume for Skill-Gap Analysis
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedResumeId}
              onChange={(e) => {
                setSelectedResumeId(e.target.value);
                setMatchResult(null);
              }}
              className="flex-1 rounded-xl border border-border-subtle bg-canvas px-4 py-2.5 text-sm text-white focus:border-accent-blue focus:outline-none"
            >
              {resumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.originalFileName} ({r.parsedData?.skills?.length || 0} skills)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleRunMatch}
              disabled={matching || !selectedResumeId}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-accent-violet/40 bg-accent-violet/15 hover:bg-accent-violet/25 px-4 py-2.5 text-sm font-medium text-violet-200 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {matching ? 'Analyzing...' : 'Analyze Skill Match'}
            </button>

            <button
              type="button"
              onClick={handleApply}
              disabled={applying || !selectedResumeId}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {applying ? 'Applying...' : 'Apply Now'}
            </button>
          </div>
        </div>
      )}

      {matchResult && (
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-4">
            <div>
              <p className="text-xs font-mono uppercase text-slate-400">
                Job Readiness Match Score
              </p>
              <p className="text-3xl font-bold text-white mt-1">
                {matchResult.matchScore}%
              </p>
              <p className="text-xs text-slate-300 mt-1">{matchResult.readinessVerdict}</p>
            </div>
            <StatusBadge tone={matchResult.aiAssisted ? 'violet' : 'info'}>
              {matchResult.aiAssisted ? 'Gemini AI Match' : 'Deterministic Baseline'}
            </StatusBadge>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-canvas/70 border border-border-subtle p-4 space-y-2">
              <h3 className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Matched Skills ({matchResult.matchedSkills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {matchResult.matchedSkills?.length ? (
                  matchResult.matchedSkills.map((s) => (
                    <StatusBadge key={s} tone="success">
                      {s}
                    </StatusBadge>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">None detected yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-canvas/70 border border-border-subtle p-4 space-y-2">
              <h3 className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                Missing Skills ({matchResult.missingSkills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {matchResult.missingSkills?.length ? (
                  matchResult.missingSkills.map((s) => (
                    <StatusBadge key={s} tone="warning">
                      {s}
                    </StatusBadge>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">No missing required skills.</p>
                )}
              </div>
            </div>
          </div>

          {matchResult.skillGaps?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase text-slate-400">
                Skill Gap Breakdown
              </h3>
              <div className="space-y-2">
                {matchResult.skillGaps.map((gap, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border-subtle bg-elevated/60 p-3 flex items-start justify-between gap-3"
                  >
                    <div className="text-xs">
                      <span className="font-semibold text-white">{gap.skill}: </span>
                      <span className="text-slate-300">{gap.gapNote}</span>
                    </div>
                    <StatusBadge
                      tone={gap.importance === 'mandatory' ? 'danger' : 'warning'}
                    >
                      {gap.importance}
                    </StatusBadge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {matchResult.recommendations?.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase text-slate-400">
                Personalized Preparation Steps
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {matchResult.recommendations.map((rec, i) => (
                  <li key={i}>• {rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
