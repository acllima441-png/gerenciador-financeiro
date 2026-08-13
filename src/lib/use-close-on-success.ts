import { useEffect, useRef } from "react";

/**
 * Server actions used with useActionState return `undefined` both before
 * any submission and after a successful one (when there's no error to show),
 * so `state` alone can't distinguish "not submitted yet" from "just succeeded".
 * This tracks the pending->idle transition instead.
 */
export function useCloseOnSuccess(
  pending: boolean,
  hasError: boolean,
  onSuccess: () => void,
) {
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !hasError) {
      onSuccess();
    }
    wasPending.current = pending;
  }, [pending, hasError, onSuccess]);
}
