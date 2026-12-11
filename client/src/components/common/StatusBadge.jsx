const TONE_MAP = {
  success: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  warning: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
  danger: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  info: 'bg-accent-blue/10 text-blue-300 border-accent-blue/30',
  violet: 'bg-accent-violet/10 text-violet-300 border-accent-violet/30',
  neutral: 'bg-slate-800/80 text-slate-300 border-border-subtle',
};

export function StatusBadge({ tone = 'neutral', dot = false, children }) {
  const styles = TONE_MAP[tone] || TONE_MAP.neutral;
  const dotColor =
    tone === 'success'
      ? 'bg-emerald-400'
      : tone === 'warning'
        ? 'bg-amber-400'
        : tone === 'danger'
          ? 'bg-rose-400'
          : tone === 'violet'
            ? 'bg-accent-violet'
            : 'bg-accent-blue';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      {children}
    </span>
  );
}
