import { useHealth } from '@/hooks/useHealth';

export function ApiStatus() {
  const { data, isPending, isError } = useHealth();

  const state = isPending
    ? { label: 'Vérification…', dot: 'bg-muted' }
    : isError
      ? { label: 'API hors ligne', dot: 'bg-danger' }
      : data.database === 'up'
        ? { label: 'API en ligne', dot: 'bg-success' }
        : { label: 'Base de données indisponible', dot: 'bg-danger' };

  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-xs font-medium">
      <span className={`h-2 w-2 rounded-full ${state.dot}`} aria-hidden="true" />
      {state.label}
    </span>
  );
}
