import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export function Card({
  title,
  subtitle,
  children,
  className = '',
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-slate-800 bg-slate-900/60 p-5 shadow-sm ${className}`}>
      {title && <h3 className="text-base font-semibold text-slate-100">{title}</h3>}
      {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
      <div className={title || subtitle ? 'mt-4' : ''}>{children}</div>
    </div>
  );
}

export function MetricCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-900/40 p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-sky-400">{value}</p>
      {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
    </div>
  );
}

export function UnavailableNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
      <p className="text-sm text-amber-200">{message}</p>
    </div>
  );
}

export function SourceTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
      {children}
    </span>
  );
}

export function useLoaded<T>(loader: () => Promise<T>, deps: unknown[]): {
  data: T | null;
  error: string | null;
} {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({
    data: null,
    error: null,
  });
  const [loaded, setLoaded] = useState(false);
  if (!loaded) {
    setLoaded(true);
    loader().then(
      (data) => setState({ data, error: null }),
      (err: unknown) =>
        setState({
          data: null,
          error: err instanceof Error ? err.message : 'Failed to load data.',
        }),
    );
  }
  void deps;
  return state;
}
