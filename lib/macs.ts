import { useSyncExternalStore } from "react";
import type { Macs } from "./site";

// The Mac count picked in the pricing card, shared with every buy button on the page.
let current: Macs = 1;
const listeners = new Set<() => void>();

export function setMacs(macs: Macs) {
  current = macs;
  listeners.forEach((l) => l());
}

export function useMacs() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => current,
    () => 1 as Macs,
  );
}
