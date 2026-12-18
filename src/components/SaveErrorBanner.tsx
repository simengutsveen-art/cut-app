import { useEffect, useState } from 'react';
import { subscribeSaveErrors } from '../lib/saveErrors';
import { IconWarning } from './icons';
import { Button } from './ui';

/** Viser et varsel når en lagring har feilet (se persist i src/lib/saveErrors.ts). */
export function SaveErrorBanner() {
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => subscribeSaveErrors(setMessage), []);

  if (!message) return null;
  return (
    <div
      role="alert"
      className="glass animate-sheet fixed inset-x-3 top-[calc(env(safe-area-inset-top)+8px)] z-50 mx-auto flex max-w-xl items-start gap-3 rounded-2xl border border-bad p-3"
    >
      <IconWarning className="mt-0.5 shrink-0 text-bad" />
      <p className="flex-1 text-sm">
        <span className="font-semibold">Kunne ikke lagre.</span> {message}
      </p>
      <Button size="sm" variant="secondary" onClick={() => setMessage(null)}>
        Lukk
      </Button>
    </div>
  );
}
