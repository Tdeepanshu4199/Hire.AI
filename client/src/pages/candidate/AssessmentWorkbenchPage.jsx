import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  ArrowLeft,
  CheckCircle2,
  Play,
  Send,
  Shield,
  XCircle,
} from 'lucide-react';
import {
  fetchAssessmentById,
  submitAssessmentSolution,
} from '../../api/assessmentApi.js';
import { useJsTestRunner } from '../../hooks/useJsTestRunner.js';
import { useToast } from '../../context/ToastContext.jsx';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function AssessmentWorkbenchPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const { running, result: testResult, setResult: setTestResult, runTests } = useJsTestRunner();

  const [assessment, setAssessment] = useState(null);
  const [code, setCode] = useState('');
  const [explanationText, setExplanationText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const loadAssessment = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAssessmentById(id);
      setAssessment(data);
      setCode(data.submittedCode || data.starterCode);
      setExplanationText(data.explanationText || '');
      if (data.clientTestSummary?.total) {
        setTestResult(data.clientTestSummary);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, setTestResult]);

  useEffect(() => {
    loadAssessment();
  }, [loadAssessment]);

  const handleRunIsolatedTests = async () => {
    if (!assessment) return null;
    return runTests({
      code,
      entryFunctionName: assessment.entryFunctionName,
      testCases: assessment.testCases || [],
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const summary = testResult || (await handleRunIsolatedTests());
      const updated = await submitAssessmentSolution(id, {
        submittedCode: code,
        explanationText,
        clientTestSummary: summary || undefined,
      });
      setAssessment(updated);
      showToast('Assessment submitted and evaluated.', 'success');
    } catch (err) {
      const detail = err.details?.[0]?.message;
      setError(detail || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Booting isolated JavaScript workbench..." />
      </div>
    );
  }

  if (error && !assessment) {
    return (
      <ErrorBanner title="Cannot load assessment" message={error} onRetry={loadAssessment} />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/candidate/assessments"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Assessments
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-bold text-white">{assessment.title}</h1>
            <StatusBadge tone={assessment.type === 'debugging' ? 'warning' : 'info'}>
              {assessment.type}
            </StatusBadge>
            <StatusBadge tone="violet">{assessment.difficulty}</StatusBadge>
            <StatusBadge tone={assessment.status === 'evaluated' ? 'success' : 'neutral'}>
              {assessment.status}
            </StatusBadge>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200">
          <Shield className="w-3.5 h-3.5" />
          Isolated Web Worker Sandbox (2s timeout, no network/secrets)
        </div>
      </div>

      {error && <ErrorBanner title="Submission Error" message={error} />}

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Spec, Outcomes, Criteria, Test Results */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-4">
            <div>
              <h2 className="text-xs font-mono uppercase text-slate-400">
                Problem Statement
              </h2>
              <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                {assessment.problemStatement}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase text-slate-400">
                Expected Outcomes
              </h3>
              <ul className="mt-2 space-y-1 text-xs text-slate-300">
                {assessment.expectedOutcomes?.map((o, i) => (
                  <li key={i}>• {o}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-mono uppercase text-slate-400">
                Evaluation Criteria
              </h3>
              <div className="mt-2 space-y-2">
                {assessment.evaluationCriteria?.map((c, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-border-subtle bg-canvas/60 px-3 py-2 text-xs flex justify-between gap-2"
                  >
                    <span className="text-slate-200 font-medium">{c.criterion}</span>
                    <span className="font-mono text-accent-blue">{c.weight}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Isolated Worker Test Output */}
          <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase text-slate-400">
                Browser Test Runner ({assessment.testCases?.length || 0} Cases)
              </h3>
              {testResult && (
                <StatusBadge
                  tone={
                    testResult.passed === testResult.total && testResult.total > 0
                      ? 'success'
                      : 'warning'
                  }
                >
                  {testResult.passed}/{testResult.total} Passed ({testResult.executionTimeMs}ms)
                </StatusBadge>
              )}
            </div>

            {testResult?.runtimeError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-mono text-rose-200">
                {testResult.runtimeError}
              </div>
            )}

            {testResult?.details?.length > 0 ? (
              <div className="space-y-2">
                {testResult.details.map((tc, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-border-subtle bg-canvas/80 p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-200">{tc.name}</span>
                      {tc.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      )}
                    </div>
                    {!tc.passed && (
                      <p className="font-mono text-[11px] text-slate-400">
                        Expected: {JSON.stringify(tc.expected)} | Got:{' '}
                        {tc.error ? `Error(${tc.error})` : JSON.stringify(tc.actual)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Click &ldquo;Run Isolated Tests&rdquo; to verify your JavaScript solution inside
                the Web Worker sandbox.
              </p>
            )}
          </div>
        </div>

        {/* Right: CodeMirror Editor + Explanation + Evaluation */}
        <div className="lg:col-span-7 space-y-5">
          <div className="rounded-2xl border border-border-subtle bg-surface overflow-hidden">
            <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between bg-elevated/60">
              <span className="text-xs font-mono text-slate-300">
                solution.js • entry: {assessment.entryFunctionName}()
              </span>
              <button
                type="button"
                onClick={handleRunIsolatedTests}
                disabled={running}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5" />
                {running ? 'Running...' : 'Run Isolated Tests'}
              </button>
            </div>

            <CodeMirror
              value={code}
              height="320px"
              theme={oneDark}
              extensions={[javascript()]}
              onChange={(val) => setCode(val)}
              className="text-sm"
            />
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-3"
          >
            <label className="block text-xs font-medium text-slate-300">
              Technical Explanation / Root-Cause Analysis (Required)
            </label>
            <textarea
              rows={4}
              required
              minLength={10}
              value={explanationText}
              onChange={(e) => setExplanationText(e.target.value)}
              placeholder="Explain your algorithm or the root cause of the bugs fixed, time/space complexity, and edge cases handled..."
              className="w-full rounded-xl border border-border-subtle bg-canvas p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white shadow-glow disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting & Evaluating...' : 'Submit Assessment'}
              </button>
            </div>
          </form>

          {assessment.status === 'evaluated' && assessment.evaluation && (
            <div className="rounded-2xl border border-emerald-500/30 bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Assessment Evaluation</h3>
                <StatusBadge tone="success">
                  Overall: {assessment.evaluation.overallScore}/100
                </StatusBadge>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-slate-400">Code Quality</p>
                  <p className="text-base font-bold text-white">
                    {assessment.evaluation.codeQualityScore}
                  </p>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-slate-400">Problem Solving</p>
                  <p className="text-base font-bold text-white">
                    {assessment.evaluation.problemSolvingScore}
                  </p>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-slate-400">Debugging</p>
                  <p className="text-base font-bold text-white">
                    {assessment.evaluation.debuggingScore}
                  </p>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-slate-400">Tech Depth</p>
                  <p className="text-base font-bold text-white">
                    {assessment.evaluation.technicalKnowledgeScore}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-300">
                {assessment.evaluation.feedbackNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
