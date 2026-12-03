import type { ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * Barra de acciones masivas que aparece sobre la tabla cuando hay filas
 * tildadas. `text` lleva el resumen ("3 productos seleccionados").
 */
export function BulkBar({
  text,
  busy,
  onClear,
  children,
}: {
  text: ReactNode;
  busy?: boolean;
  onClear: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
      <span className="text-sm font-medium text-foreground">{text}</span>
      {children}
      <button
        type="button"
        onClick={onClear}
        disabled={busy}
        className="ml-auto flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
      >
        <X className="w-4 h-4" /> Limpiar selección
      </button>
    </div>
  );
}
