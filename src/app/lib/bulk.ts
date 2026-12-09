/**
 * Aplica `fn` a cada ítem en serie (sin saturar la API) y cuenta éxitos y
 * fallos: las operaciones bulk no son atómicas, cada ítem puede fallar solo.
 */
export async function runBulk<T>(items: T[], fn: (item: T) => Promise<unknown>) {
  let ok = 0;
  let fail = 0;
  for (const item of items) {
    try {
      await fn(item);
      ok++;
    } catch {
      fail++;
    }
  }
  return { ok, fail };
}
