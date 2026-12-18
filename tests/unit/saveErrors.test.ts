import { afterEach, describe, expect, it, vi } from 'vitest';
import { persist, saveErrorMessage, subscribeSaveErrors } from '../../src/lib/saveErrors';

describe('lagringsfeil', () => {
  afterEach(() => vi.restoreAllMocks());

  it('melder fra når en lagring feiler', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const listener = vi.fn();
    const unsubscribe = subscribeSaveErrors(listener);
    persist(Promise.reject(new Error('IndexedDB er borte')));
    await vi.waitFor(() => expect(listener).toHaveBeenCalledOnce());
    expect(listener.mock.calls[0][0]).toMatch(/ikke lagret/);
    unsubscribe();
  });

  it('sier ingenting når lagringen går bra', async () => {
    const listener = vi.fn();
    const unsubscribe = subscribeSaveErrors(listener);
    persist(Promise.resolve());
    await new Promise((r) => setTimeout(r, 0));
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('forklarer full lagringsplass, også når Dexie pakker inn feilen', () => {
    const quota = new DOMException('full', 'QuotaExceededError');
    expect(saveErrorMessage(quota)).toMatch(/full/);
    expect(saveErrorMessage({ name: 'AbortError', inner: quota })).toMatch(/full/);
    expect(saveErrorMessage(new Error('annet'))).toMatch(/ikke lagret/);
  });
});
