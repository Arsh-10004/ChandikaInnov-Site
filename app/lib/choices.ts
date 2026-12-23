import { useSyncExternalStore } from "react";
import { useSearchParams } from "react-router";

const none = new URLSearchParams();
const never = () => () => {};

/** The choices kept in the address. The pages were written out without them, so a page just loaded starts with none and picks them up at once. */
export function useChoices() {
  const [params, setParams] = useSearchParams();
  const ready = useSyncExternalStore(never, () => true, () => false);
  return [ready ? params : none, setParams] as const;
}
