import { useEffect, useState } from 'react';

interface Options<T> {
  /** Filas que no se pueden tildar (p. ej. la propia cuenta en Usuarios). */
  selectable?: (row: T) => boolean;
}

/**
 * Selección de filas para acciones masivas (solo las visibles). Se limpia
 * cuando cambian los resultados: página, filtros o refetch.
 *
 *   const { selected, selectedRows, selection, clear } = useRowSelection(rows, (r) => r.id);
 *   <DataTable selection={selection} ... />
 */
export function useRowSelection<T>(rows: T[] | undefined, key: (row: T) => string | number, opts: Options<T> = {}) {
  const [selected, setSelected] = useState<ReadonlySet<string | number>>(new Set());

  useEffect(() => setSelected(new Set()), [rows]);

  const canSelect = (row: T) => !opts.selectable || opts.selectable(row);

  const toggle = (k: string | number, checked: boolean) => {
    const row = rows?.find((r) => key(r) === k);
    if (row && !canSelect(row)) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(k);
      else next.delete(k);
      return next;
    });
  };

  return {
    selected,
    selectedRows: (rows ?? []).filter((r) => selected.has(key(r))),
    clear: () => setSelected(new Set()),
    selection: {
      selected,
      onToggle: toggle,
      onToggleAll: (checked: boolean) =>
        setSelected(checked ? new Set((rows ?? []).filter(canSelect).map(key)) : new Set()),
    },
  };
}
