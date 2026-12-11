import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Building2, Lock, Mail, User, UserPlus } from 'lucide-react';
import { AuthLayout } from '../../layouts/AuthLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ErrorBanner } from '../../components/common/ErrorBanner.jsx';

export function RegisterPage() {
  const { isAuthenticated, user, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [role, setRole] = useState('candidate');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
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
      const created = await register({
        name,
        email,
        password,
        role,
        company: role === 'recruiter' ? company : '',
      });
      showToast('Account created successfully.', 'success');
      navigate(
        created.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/profile',
        { replace: true }
      );
    } catch (err) {
      const detailMsg = err.details?.[0]?.message;
      setError(detailMsg || err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your HIRE.AI account"
      subtitle="Select your role to launch a tailored workspace."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorBanner title="Registration Failed" message={error} />}

        <div className="grid grid-cols-2 gap-2.5 p-1 rounded-xl bg-canvas border border-border-subtle">
          <button
            type="button"
            onClick={() => setRole('candidate')}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              role === 'candidate'
                ? 'bg-accent-blue text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Candidate
          </button>
          <button
            type="button"
            onClick={() => setRole('recruiter')}
            className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
              role === 'recruiter'
                ? 'bg-accent-violet text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Recruiter
          </button>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-name" className="block text-xs font-medium text-slate-300">
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Mercer"
              className="w-full rounded-xl border border-border-subtle bg-canvas pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="reg-email" className="block text-xs font-medium text-slate-300">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full rounded-xl border border-border-subtle bg-canvas pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>

        {role === 'recruiter' && (
          <div className="space-y-1.5">
            <label htmlFor="reg-company" className="block text-xs font-medium text-slate-300">
              Company / Organization
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reg-company"
                type="text"
                required
                minLength={2}
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Cloud Labs"
                className="w-full rounded-xl border border-border-subtle bg-canvas pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-violet focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="reg-password" className="block text-xs font-medium text-slate-300">
            Password (min 8 characters)
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full rounded-xl border border-border-subtle bg-canvas pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-accent-blue focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-medium text-white disabled:opacity-60 transition-all ${
            role === 'recruiter'
              ? 'bg-accent-violet hover:bg-violet-600 shadow-violetGlow'
              : 'bg-accent-blue hover:bg-accent-blueHover shadow-glow'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          {submitting
            ? 'Creating Account...'
            : `Create ${role === 'recruiter' ? 'Recruiter' : 'Candidate'} Account`}
        </button>

        <p className="text-center text-xs text-slate-400 pt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-accent-blue hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
