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
 * Activar/desactivar varios registros en serie. Desactivar pide confirmación
 * porque es la acción masiva potencialmente disruptiva; activar va directo.
 *
 *   const bulkActive = useBulkActiveToggle(setActive, { one: 'producto', many: 'productos' });
 *   <Button onClick={() => bulkActive.apply(ids, true)}>Activar</Button>
 */
export function useBulkActiveToggle(
  setActive: (id: Id, active: boolean) => Promise<unknown>,
  noun: BulkNoun,
) {
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);

  const run = async (ids: Id[], active: boolean) => {
    if (busy || !ids.length) return;
    setBusy(true);
    const { ok, fail } = await runBulk(ids, (id) => setActive(id, active));
    setBusy(false);
    const count = ok === 1 ? noun.one : noun.many;
    const stem = active ? 'activad' : 'desactivad';
    const ending = noun.feminine ? (ok === 1 ? 'a' : 'as') : ok === 1 ? 'o' : 'os';
    if (fail === 0) toast.success(`${ok} ${count} ${stem}${ending}`);
    else toast.warning(`${ok} ${count} ${stem}${ending}; ${fail} no se pudieron ${active ? 'activar' : 'desactivar'}`);
  };

  const apply = (ids: Id[], active: boolean) => {
    if (!ids.length) return;
    if (active) {
      void run(ids, true);
      return;
    }
    const many = ids.length === 1 ? noun.one : noun.many;
    const inactiveEnding = noun.feminine ? 'as' : 'os';
    confirm({
      title: `Desactivar ${many}`,
      message: `${ids.length} ${many} van a quedar inactiv${inactiveEnding}. Podés reactivarl${noun.feminine ? 'as' : 'os'} cuando quieras.`,
      confirmText: 'Desactivar',
      variant: 'warning',
      onConfirm: () => run(ids, false),
    });
  };

  return { apply, busy };
}
