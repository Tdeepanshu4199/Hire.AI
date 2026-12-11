import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Code2,
  Database,
  FileSearch,
  Mic,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { fetchSystemHealth } from '../../api/healthApi.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

const CANDIDATE_PILLARS = [
  {
    icon: FileSearch,
    title: 'Resume Intelligence & Skill Gaps',
    description:
      'Extract structured experience from PDF resumes, benchmark against real roles, and receive concrete improvement plans.',
  },
  {
    icon: Mic,
    title: 'Adaptive Interview Studio',
    description:
      'Practice Technical and HR rounds with browser voice capture and context-aware follow-up probing.',
  },
  {
    icon: Code2,
    title: 'Isolated JS Coding & Debugging',
    description:
      'Solve practical JavaScript tasks inside a restricted browser sandbox with clear evaluation criteria.',
  },
];

const RECRUITER_PILLARS = [
  {
    icon: Briefcase,
    title: 'Weighted Job Rubrics',
    description:
      'Define mandatory vs. preferred skills and configure interview & coding assessment parameters per role.',
  },
  {
    icon: UserCheck,
    title: 'Evidence-Backed Reports',
    description:
      'Inspect 5-dimension competency scores anchored to actual interview quotes and code submissions.',
  },
  {
    icon: ShieldCheck,
    title: 'Human-First Hiring Decisions',
    description:
      'Compare shortlisted applicants side-by-side while preserving full human review and decision accountability.',
  },
];

export function LandingPage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchSystemHealth();
      setHealth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  const dbConnected = health?.database?.status === 'connected';

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-40" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-96 w-[44rem] rounded-full bg-accent-blue/10 blur-3xl" />

      <section className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <StatusBadge tone="violet" dot>
              Phase 1 Active • Core Infrastructure Verified
            </StatusBadge>

            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
              Career Intelligence &amp;{' '}
              <span className="bg-gradient-to-r from-accent-blue via-blue-400 to-accent-violet bg-clip-text text-transparent">
                Technical Assessment
              </span>{' '}
              Built for Signal.
            </h1>

            <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
              HIRE.AI 2.0 connects candidates and recruiters through structured resume
              diagnostics, adaptive technical interviews, isolated JavaScript coding
              workbenches, and transparent, human-reviewed evaluation reports.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-5 py-2.5 text-sm font-medium text-white shadow-glow transition-all"
              >
                Launch Workspace
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/system-status"
                className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface hover:bg-elevated px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors"
              >
                System Diagnostics
              </Link>
            </div>
          </div>

          {/* Live Backend Connectivity Widget */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-border-subtle bg-surface/90 backdrop-blur p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-5">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Live Integration Telemetry
                  </p>
                  <h2 className="text-base font-semibold text-white mt-0.5">
                    API &amp; MongoDB Atlas Status
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={loadHealth}
                  disabled={loading}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-elevated hover:border-border-strong px-3 py-1.5 text-xs font-medium text-slate-300 disabled:opacity-50 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              {loading && (
                <div className="py-8 flex justify-center">
                  <Spinner label="Checking backend health endpoint..." />
                </div>
              )}

              {!loading && error && (
                <ErrorBanner
                  title="Backend Unreachable"
                  message={error}
                  onRetry={loadHealth}
                />
              )}

              {!loading && !error && health && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between rounded-xl bg-elevated/80 border border-border-subtle px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm text-slate-300">Express REST API</span>
                    </div>
                    <StatusBadge tone="success" dot>
                      Online (v{health.version})
                    </StatusBadge>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-elevated/80 border border-border-subtle px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Database className="w-4 h-4 text-accent-blue" />
                      <span className="text-sm text-slate-300">MongoDB Atlas</span>
                    </div>
                    <StatusBadge tone={dbConnected ? 'success' : 'warning'} dot>
                      {dbConnected
                        ? 'Connected'
                        : health.database?.configured
                          ? health.database?.status
                          : 'Awaiting .env URI'}
                    </StatusBadge>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-elevated/80 border border-border-subtle px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4 text-accent-violet" />
                      <span className="text-sm text-slate-300">Gemini AI Services</span>
                    </div>
                    <StatusBadge tone="violet">Scheduled Phase 3</StatusBadge>
                  </div>

                  <p className="text-[11px] font-mono text-slate-500 pt-1">
                    Last heartbeat: {new Date(health.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section
        id="architecture"
        className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20"
      >
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border-subtle bg-surface/80 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge tone="info">Candidate Experience</StatusBadge>
              <span className="text-xs font-mono text-slate-500">Phase 2–7</span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              Prepare with Measurable Signal
            </h2>
            <div className="space-y-4">
              {CANDIDATE_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-xl border border-border-subtle/70 bg-elevated/50 p-4"
                  >
                    <div className="h-9 w-9 rounded-lg bg-accent-blue/10 border border-accent-blue/25 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-accent-blue" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface/80 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge tone="violet">Recruiter Experience</StatusBadge>
              <span className="text-xs font-mono text-slate-500">Phase 2–7</span>
            </div>
            <h2 className="text-xl font-semibold text-white">
              Evaluate with Transparent Evidence
            </h2>
            <div className="space-y-4">
              {RECRUITER_PILLARS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-xl border border-border-subtle/70 bg-elevated/50 p-4"
                  >
                    <div className="h-9 w-9 rounded-lg bg-accent-violet/10 border border-accent-violet/25 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-accent-violet" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
