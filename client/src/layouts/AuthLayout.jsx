import { Link } from 'react-router-dom';
import { Cpu } from 'lucide-react';

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center px-4 py-12 relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-30" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[34rem] rounded-full bg-accent-blue/10 blur-3xl" />

      <div className="relative mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent-blue to-accent-violet p-[1px] shadow-glow">
              <div className="h-full w-full rounded-[11px] bg-surface flex items-center justify-center">
                <Cpu className="w-5 h-5 text-accent-blue" />
              </div>
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">
              HIRE.AI <span className="text-accent-blue font-mono text-xs">2.0</span>
            </span>
          </Link>

          <div>
            <h1 className="text-2xl font-bold text-white">{title}</h1>
            {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-surface/95 backdrop-blur p-6 sm:p-8 shadow-2xl">
          {children}
        </div>
      </div>
    </div>
  );
}
