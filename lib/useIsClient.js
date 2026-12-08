import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Returns true on the client after hydration and false during SSR.
 */
export function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
