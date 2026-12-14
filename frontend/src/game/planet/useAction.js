import { useCallback, useState } from 'react';
import { useToast } from '../../components/ui/Toasts';
import { useGalaxy } from '../GalaxyContext';
import { describeError } from '../../api/client';
import { LOAD_STATUS, PURCHASE_STATUS } from '../../data/gameRules';

/**
 * Runs a backend call, translates the returned PurchaseStatus / ShipLoadStatus into a toast
 * and refreshes the galaxy state afterwards.
 */
export default function useAction() {
  const notify = useToast();
  const { refresh } = useGalaxy();
  const [pending, setPending] = useState(null);

  const run = useCallback(
    async (key, call, successText) => {
      setPending(key);
      try {
        const result = await call();
        const status = typeof result === 'string' ? PURCHASE_STATUS[result] || LOAD_STATUS[result] : null;
        if (status) notify(status.ok ? successText || status.text : status.text, status.ok ? 'ok' : 'error');
        else notify(successText || 'Done');
        await refresh();
        return status ? status.ok : true;
      } catch (err) {
        notify(describeError(err), 'error');
        return false;
      } finally {
        setPending(null);
      }
    },
    [notify, refresh],
  );

  return { run, pending };
}
