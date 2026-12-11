import { Loader2 } from 'lucide-react';

export function Spinner({ size = 'md', label = 'Loading...' }) {
  const sizeClass =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-8 h-8' : 'w-5 h-5';

  return (
    <div className="inline-flex items-center gap-2.5 text-slate-300">
      <Loader2 className={`${sizeClass} animate-spin text-accent-blue`} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
}
