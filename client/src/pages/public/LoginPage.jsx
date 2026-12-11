import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, LogIn } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';

export function LoginPage() {
  const { isAuthenticated, user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (isAuthenticated && user) {
    const dest = user.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const loggedInUser = await login({ email, password });
      showToast(`Welcome back, ${loggedInUser.name}!`, 'success');
      const fallback =
        loggedInUser.role === 'recruiter'
          ? '/recruiter/dashboard'
          : '/candidate/dashboard';
      const target = location.state?.from?.pathname || fallback;
      navigate(target, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in to HIRE.AI"
      subtitle="Access your Candidate or Recruiter workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorBanner title="Sign In Failed" message={error} />}

        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-xs font-medium text-slate-300">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-border-subtle bg-canvas pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className="block text-xs font-medium text-slate-300">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-border-subtle bg-canvas pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent-blue hover:bg-accent-blueHover py-2.5 text-sm font-medium text-white shadow-glow disabled:opacity-60 transition-all"
        >
          <LogIn className="w-4 h-4" />
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="text-center text-xs text-slate-400 pt-2">
          New to HIRE.AI 2.0?{' '}
          <Link to="/register" className="text-accent-blue hover:underline font-medium">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
