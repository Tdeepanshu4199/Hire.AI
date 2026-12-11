import { Link, NavLink } from 'react-router-dom';
import { Cpu, Activity, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function PublicLayout({ children }) {
  const { isAuthenticated, user } = useAuth();
  const dashboardPath =
    user?.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-slate-100">
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-accent-blue to-accent-violet p-[1px] shadow-glow">
              <div className="h-full w-full rounded-[11px] bg-surface flex items-center justify-center">
                <Cpu className="w-4 h-4 text-accent-blue group-hover:text-accent-violet transition-colors" />
              </div>
            </div>
            <div>
              <span className="font-semibold tracking-tight text-slate-100">
                HIRE.AI
              </span>
              <span className="ml-1.5 rounded-md bg-accent-blue/15 border border-accent-blue/30 px-1.5 py-0.5 text-[10px] font-mono font-medium text-blue-300">
                2.0
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `hidden sm:inline-flex px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-elevated text-white border border-border-subtle'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              Overview
            </NavLink>
            <NavLink
              to="/system-status"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-elevated text-white border border-border-subtle'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Activity className="w-4 h-4 text-accent-blue" />
              <span className="hidden sm:inline">Diagnostics</span>
            </NavLink>

            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent-blue hover:bg-accent-blueHover px-3.5 py-1.5 text-sm font-medium text-white transition-colors"
              >
                Dashboard
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-accent-blue hover:bg-accent-blueHover px-3.5 py-1.5 text-sm font-medium text-white transition-colors"
                >
                  Get Started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-border-subtle bg-surface/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>HIRE.AI 2.0 — AI Career Intelligence &amp; Technical Assessment Platform</p>
          <p className="font-mono">JavaScript Full-Stack • Modular MVC</p>
        </div>
      </footer>
    </div>
  );
}
