import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Info, ShieldAlert, TrendingUp } from 'lucide-react';
import { fetchReportById } from '../../api/reportApi.js';
import { CompetencyRadarChart } from '../../components/charts/CompetencyRadarChart.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function ReportDetailPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchReportById(id);
      setReport(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading performance report..." />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorBanner title="Cannot load report" message={error} onRetry={loadReport} />
    );
  }

  return (
    <div className="space-y-6">
      <Link
        to="/candidate/reports"
        className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Reports
      </Link>

      {/* Summary Banner */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-white">{report.targetRole}</h1>
            <StatusBadge tone="violet">{report.reportType}</StatusBadge>
            <StatusBadge tone={report.aiAssisted ? 'info' : 'neutral'}>
              {report.aiAssisted ? 'Gemini Synthesized' : 'Deterministic Rubric'}
            </StatusBadge>
          </div>
          <p className="text-xs text-slate-400">
            {report.aiConfidenceNote}
          </p>
        </div>

        <div className="rounded-2xl border border-accent-blue/30 bg-accent-blue/10 px-6 py-4 text-center shrink-0">
          <p className="text-[11px] font-mono uppercase text-blue-300">Overall Score</p>
          <p className="text-3xl font-bold text-white">{report.scores?.overall}/100</p>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-4 py-3 flex items-start gap-2.5 text-xs text-amber-200/90">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>{report.disclaimer}</p>
      </div>

      {/* Radar + Score Breakdown */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl border border-border-subtle bg-surface p-6">
          <h2 className="text-sm font-semibold text-white mb-2">
            5-Dimension Competency Profile
          </h2>
          <CompetencyRadarChart scores={report.scores} />
        </div>

        <div className="lg:col-span-6 rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
          <h2 className="text-sm font-semibold text-white">Dimension Breakdown</h2>
          {[
            ['Technical Knowledge', report.scores?.technicalKnowledge],
            ['Problem Solving', report.scores?.problemSolving],
            ['Debugging Skills', report.scores?.debugging],
            ['Communication & Explanation', report.scores?.communication],
            ['Code Quality', report.scores?.codeQuality],
          ].map(([label, val]) => (
            <div key={label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-300">{label}</span>
                <span className="font-mono text-white">{val}/100</span>
              </div>
              <div className="h-2 rounded-full bg-elevated overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-accent-blue to-accent-violet"
                  style={{ width: `${val || 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
          <h2 className="text-sm font-semibold text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Demonstrated Strengths
          </h2>
          <ul className="space-y-2 text-xs text-slate-300">
            {report.strengths?.map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-3">
          <h2 className="text-sm font-semibold text-amber-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            Areas for Improvement
          </h2>
          <ul className="space-y-2 text-xs text-slate-300">
            {report.weaknesses?.map((w, i) => (
              <li key={i}>• {w}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Transparent Evidence */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white">
          Transparent Assessment Evidence ({report.evidence?.length || 0})
        </h2>
        <div className="space-y-3">
          {report.evidence?.map((ev, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border-subtle bg-canvas/70 p-4 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-white">{ev.claim}</span>
                <div className="flex items-center gap-2">
                  <StatusBadge tone="info">{ev.dimension}</StatusBadge>
                  <StatusBadge
                    tone={
                      ev.impact === 'positive'
                        ? 'success'
                        : ev.impact === 'negative'
                          ? 'danger'
                          : 'neutral'
                    }
                  >
                    {ev.sourceRef || ev.sourceType}
                  </StatusBadge>
                </div>
              </div>
              {ev.quoteOrSnippet && (
                <pre className="rounded-lg bg-surface border border-border-subtle p-3 text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-pre-wrap">
                  {ev.quoteOrSnippet}
                </pre>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Improvement Plan */}
      <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
        <h2 className="text-sm font-semibold text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent-blue" />
          Personalized Improvement Plan
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {report.improvementPlan?.map((plan, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-border-subtle bg-elevated/60 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-white">{plan.area}</p>
                <StatusBadge tone={plan.priority === 'high' ? 'danger' : 'info'}>
                  {plan.priority}
                </StatusBadge>
              </div>
              <ul className="space-y-1 text-xs text-slate-300">
                {plan.actionSteps?.map((step, i) => (
                  <li key={i}>• {step}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
