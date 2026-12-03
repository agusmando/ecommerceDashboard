import { useState } from 'react';
import { toast } from 'sonner';
import type { Id } from '../api/types';
import { useConfirm } from '../components/ConfirmProvider';
import { runBulk } from '../lib/bulk';

export interface BulkNoun {
  /** "producto" */
  one: string;
  /** "productos" */
  many: string;
  /** Para concordancia de género ("oferta" → activadas). */
  feminine?: boolean;
}

/**
 * Activar/desactivar varios registros en serie. Solo toca las filas cuyo
 * estado difiere del objetivo (las que ya están en ese estado se saltean).
 * Desactivar pide confirmación; activar va directo.
 *
 *   const bulkActive = useBulkActiveToggle(setActive, { one: 'producto', many: 'productos' });
 *   {rows.some((r) => !r.active) && <Button onClick={() => bulkActive.apply(rows, true)}>Activar</Button>}
 *   {rows.some((r) => r.active) && <Button onClick={() => bulkActive.apply(rows, false)}>Desactivar</Button>}
 */
export function useBulkActiveToggle<T extends { id: Id; active: boolean }>(
  setActive: (id: Id, active: boolean) => Promise<unknown>,
  noun: BulkNoun,
) {
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);

  const run = async (targets: T[], active: boolean) => {
    if (busy || !targets.length) return;
    setBusy(true);
    const { ok, fail } = await runBulk(targets, (row) => setActive(row.id, active));
    setBusy(false);
    const count = ok === 1 ? noun.one : noun.many;
    const stem = active ? 'activad' : 'desactivad';
    const ending = noun.feminine ? (ok === 1 ? 'a' : 'as') : ok === 1 ? 'o' : 'os';
    if (fail === 0) toast.success(`${ok} ${count} ${stem}${ending}`);
    else toast.warning(`${ok} ${count} ${stem}${ending}; ${fail} no se pudieron ${active ? 'activar' : 'desactivar'}`);
  };

  const apply = (rows: T[], active: boolean) => {
    const targets = rows.filter((row) => row.active !== active);
    if (!targets.length) return;
    if (active) {
      void run(targets, true);
      return;
    }
    const many = targets.length === 1 ? noun.one : noun.many;
    const inactiveEnding = noun.feminine ? 'as' : 'os';
    confirm({
      title: `Desactivar ${many}`,
      message: `${targets.length} ${many} van a quedar inactiv${inactiveEnding}. Podés reactivarl${noun.feminine ? 'as' : 'os'} cuando quieras.`,
      confirmText: 'Desactivar',
      variant: 'warning',
      onConfirm: () => run(targets, false),
    });
  };

  return { apply, busy };
}
