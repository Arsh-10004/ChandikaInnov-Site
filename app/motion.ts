import { useEffect, useRef } from "react";
import { useLocation } from "react-router";

/** After in-page navigation, screen reader and keyboard users start at the new headline. */
export function useFocusOnNavigation() {
  const { pathname } = useLocation();
  const visited = useRef(pathname);
  useEffect(() => {
    if (visited.current === pathname) return;
    visited.current = pathname;
    const title = document.querySelector<HTMLElement>("#main h1");
    title?.setAttribute("tabindex", "-1");
    title?.focus({ preventScroll: true });
  }, [pathname]);
}
