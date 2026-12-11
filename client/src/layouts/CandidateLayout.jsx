import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Cpu, LayoutDashboard, LogOut, UserCircle2, Activity, FileText, Briefcase, Mic, Code2, BarChart3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { StatusBadge } from '../components/common/StatusBadge.jsx';

const CANDIDATE_NAV = [
  { to: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/candidate/profile', label: 'Candidate Profile', icon: UserCircle2 },
  { to: '/candidate/resumes', label: 'Resume Studio', icon: FileText },
  { to: '/candidate/jobs', label: 'Jobs & Matching', icon: Briefcase },
  { to: '/candidate/interviews', label: 'Interview Studio', icon: Mic },
  { to: '/candidate/assessments', label: 'Coding Workbench', icon: Code2 },
  { to: '/candidate/reports', label: 'Performance Reports', icon: BarChart3 },
];

export function CandidateLayout() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully.', 'info');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-canvas text-slate-100 flex">
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-border-subtle bg-surface/70">
        <div className="h-16 px-5 border-b border-border-subtle flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-violet p-[1px]">
            <div className="h-full w-full rounded-[7px] bg-surface flex items-center justify-center">
              <Cpu className="w-4 h-4 text-accent-blue" />
            </div>
          </div>
          <span className="font-semibold text-white">HIRE.AI</span>
          <StatusBadge tone="info">Candidate</StatusBadge>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {CANDIDATE_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-blue/15 text-blue-300 border border-accent-blue/30'
                      : 'text-slate-400 hover:bg-elevated hover:text-slate-200 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border-subtle space-y-2">
          <NavLink
            to="/system-status"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs text-slate-400 hover:bg-elevated hover:text-slate-200 transition-colors"
          >
            <Activity className="w-3.5 h-3.5 text-accent-blue" />
            System Diagnostics
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border-subtle bg-surface/50 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 md:hidden">
            <span className="font-semibold text-white">HIRE.AI</span>
            <StatusBadge tone="info">Candidate</StatusBadge>
          </div>

          <div className="hidden md:block text-xs font-mono text-slate-400">
            Candidate Career Workspace
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-medium text-slate-200">{user?.name}</p>
              <p className="text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden rounded-lg border border-border-subtle p-2 text-slate-300 hover:text-rose-300"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        <nav className="md:hidden flex items-center gap-2 px-4 py-2 border-b border-border-subtle bg-surface/30 overflow-x-auto">
          {CANDIDATE_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium ${
                  isActive ? 'bg-accent-blue text-white' : 'text-slate-400 bg-elevated'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
