import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, GitCompare } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { compareJobCandidates } from '../../api/reportApi.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

const BAR_COLORS = ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B'];

export function CandidateComparePage() {
  const { jobId } = useParams();
  const [searchParams] = useSearchParams();
  const idsParam = searchParams.get('ids') || '';

  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadComparison = useCallback(async () => {
    const applicationIds = idsParam.split(',').filter(Boolean);
    if (applicationIds.length < 2) {
      setError('Select at least 2 candidates from the applicants list to compare.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await compareJobCandidates({ jobId, applicationIds });
      setComparison(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [jobId, idsParam]);

  useEffect(() => {
    loadComparison();
  }, [loadComparison]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Building candidate comparison matrix..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          to={`/recruiter/jobs/${jobId}/applicants`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Applicants
        </Link>
        <ErrorBanner title="Comparison Unavailable" message={error} onRetry={loadComparison} />
      </div>
    );
  }

  const candidates = comparison.candidates || [];
  const metrics = [
    { key: 'matchScore', label: 'Resume Match' },
    { key: 'technicalKnowledge', label: 'Technical' },
    { key: 'problemSolving', label: 'Problem Solving' },
    { key: 'debugging', label: 'Debugging' },
    { key: 'communication', label: 'Communication' },
    { key: 'codeQuality', label: 'Code Quality' },
  ];

  const chartData = metrics.map((m) => {
    const row = { metric: m.label };
    candidates.forEach((c) => {
      const name = c.candidate?.name || 'Candidate';
      row[name] =
        m.key === 'matchScore'
          ? c.matchScore
          : c.report?.scores?.[m.key] ?? 0;
    });
    return row;
  });

  return (
    <div className="space-y-6">
      <Link
        to={`/recruiter/jobs/${jobId}/applicants`}
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Applicants
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <GitCompare className="w-6 h-6 text-accent-violet" />
          Candidate Comparison — {comparison.job?.title}
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Side-by-side comparison across resume match and technical competency dimensions.
        </p>
      </div>

      {/* Grouped Bar Chart */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-6">
        <h2 className="text-sm font-semibold text-white mb-4">
          Competency &amp; Match Comparison
        </h2>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2637" />
              <XAxis dataKey="metric" tick={{ fill: '#94A3B8', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#11151F',
                  borderColor: '#2E3852',
                  borderRadius: '10px',
                  color: '#F8FAFC',
                  fontSize: '12px',
                }}
              />
              <Legend />
              {candidates.map((c, idx) => (
                <Bar
                  key={c.applicationId}
                  dataKey={c.candidate?.name || `Candidate ${idx + 1}`}
                  fill={BAR_COLORS[idx % BAR_COLORS.length]}
                  radius={[4, 4, 0, 0]}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Side-by-Side Comparison Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {candidates.map((c) => (
          <div
            key={c.applicationId}
            className="rounded-2xl border border-border-subtle bg-surface p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div>
                <h3 className="text-base font-semibold text-white">{c.candidate?.name}</h3>
                <p className="text-xs text-slate-500 truncate">{c.candidate?.email}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <StatusBadge tone="info">Match: {c.matchScore}%</StatusBadge>
                <StatusBadge tone="violet">
                  Overall: {c.report?.scores?.overall ?? 'N/A'}
                </StatusBadge>
              </div>

              <div className="space-y-1 text-xs">
                <p className="text-emerald-300 font-medium">
                  Matched ({c.matchedSkills.length})
                </p>
                <p className="text-slate-400">
                  {c.matchedSkills.join(', ') || 'None'}
                </p>
              </div>

              <div className="space-y-1 text-xs">
                <p className="text-amber-300 font-medium">
                  Missing ({c.missingSkills.length})
                </p>
                <p className="text-slate-400">
                  {c.missingSkills.join(', ') || 'None'}
                </p>
              </div>
            </div>

            <Link
              to={`/recruiter/applications/${c.applicationId}`}
              className="inline-flex items-center justify-center rounded-xl border border-border-subtle bg-elevated hover:border-accent-violet px-3 py-2 text-xs font-medium text-white"
            >
              Open Full Review
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
