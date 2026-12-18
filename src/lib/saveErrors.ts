/**
 * Feil ved lagring. Skjermene kaller persist() i stedet for `void op(db, …)`, så en lagring som
 * feiler vises for brukeren (SaveErrorBanner) i stedet for å forsvinne i stillhet.
 */

type Listener = (message: string) => void;

const listeners = new Set<Listener>();

/** Melding på norsk for en feil fra IndexedDB/Dexie. */
export function saveErrorMessage(error: unknown): string {
  const names = [
    (error as { name?: unknown } | null)?.name,
    (error as { inner?: { name?: unknown } } | null)?.inner?.name,
  ];
  if (names.includes('QuotaExceededError')) {
    return 'Lagringsplassen på telefonen er full. Slett noen bilder eller frigjør plass, og prøv igjen.';
  }
  return 'Endringen ble ikke lagret. Prøv igjen. Hvis det skjer flere ganger: ta en backup og start appen på nytt.';
}

export function reportSaveError(error: unknown): void {
  console.error('Lagring feilet', error);
  const message = saveErrorMessage(error);
  for (const listener of listeners) listener(message);
}

export function subscribeSaveErrors(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Kjører en lagring uten å vente på den, men melder fra hvis den feiler. */
export function persist(work: Promise<unknown>): void {
  work.catch(reportSaveError);
}
