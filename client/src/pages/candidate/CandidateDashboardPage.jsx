import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Code2,
  FileText,
  Mic,
  Sparkles,
  Target,
  UserCircle2,
} from 'lucide-react';
import { fetchCandidateDashboard } from '../../api/candidateApi.js';
import { Spinner } from '../../components/common/Spinner.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';
import { StatusBadge } from '../../components/common/StatusBadge.jsx';

export function CandidateDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchCandidateDashboard();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Spinner size="lg" label="Loading your candidate workspace..." />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorBanner
        title="Unable to load Candidate Dashboard"
        message={error}
        onRetry={loadDashboard}
      />
    );
  }

  const { user, profile, stats } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user.name}
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {profile.headline || 'Complete your career profile to unlock tailored assessments.'}
          </p>
        </div>

        <Link
          to="/candidate/profile"
          className="inline-flex items-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-4 py-2.5 text-sm font-medium text-white transition-colors"
        >
          <UserCircle2 className="w-4 h-4" />
          Edit Candidate Profile
        </Link>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Profile Completeness</span>
            <CheckCircle2 className="w-4 h-4 text-accent-blue" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.profileCompleteness}%</p>
          <div className="h-1.5 rounded-full bg-elevated overflow-hidden">
            <div
              className="h-full bg-accent-blue transition-all"
              style={{ width: `${stats.profileCompleteness}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Target Role</span>
            <Target className="w-4 h-4 text-accent-violet" />
          </div>
          <p className="text-lg font-semibold text-white truncate">
            {profile.targetRole || 'Not specified'}
          </p>
          <p className="text-xs text-slate-500">
            {stats.skillsCount} verified/listed skills
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Readiness Score</span>
            <Award className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-white">
            {stats.readinessScore !== null ? `${stats.readinessScore}/100` : 'Pending'}
          </p>
          <p className="text-xs text-slate-500">
            Updated from your latest Evaluation Report
          </p>
        </div>
      </div>

      {/* Quick Studio Navigation */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            to: '/candidate/resumes',
            icon: FileText,
            title: 'Resume Studio',
            desc: 'Upload PDFs & inspect skills',
            tone: 'text-accent-blue',
          },
          {
            to: '/candidate/jobs',
            icon: Briefcase,
            title: 'Jobs & Matching',
            desc: 'Run skill-gap analysis & apply',
            tone: 'text-accent-violet',
          },
          {
            to: '/candidate/interviews',
            icon: Mic,
            title: 'Interview Studio',
            desc: 'Technical & HR voice/text rounds',
            tone: 'text-emerald-400',
          },
          {
            to: '/candidate/assessments',
            icon: Code2,
            title: 'Coding Workbench',
            desc: 'Isolated JS coding & debugging',
            tone: 'text-amber-400',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="rounded-2xl border border-border-subtle bg-surface hover:border-border-strong p-5 space-y-2 transition-colors"
            >
              <Icon className={`w-5 h-5 ${card.tone}`} />
              <p className="text-sm font-semibold text-white">{card.title}</p>
              <p className="text-xs text-slate-400">{card.desc}</p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-violet" />
            Listed Skills ({profile.skills?.length || 0})
          </h2>
          <Link
            to="/candidate/reports"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent-blue hover:underline"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            View Performance Reports
          </Link>
        </div>

        {profile.skills?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <StatusBadge key={skill.name} tone="info">
                {skill.name} • {skill.proficiency}
              </StatusBadge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400">
            No skills added yet. Add your core skills in your Candidate Profile to prepare
            for resume matching.
          </p>
        )}
      </div>
    </div>
  );
}
