import { useEffect, useRef } from "react";

/**
 * Runs an async fetch callback on mount, on a background interval while the tab
 * is visible, and whenever the browser window or tab regains focus.
 */
function useAutoRefresh(fetchFn, intervalMs = 15000) {
  const fnRef = useRef(fetchFn);

  useEffect(() => {
    fnRef.current = fetchFn;
  });

  useEffect(() => {
    fnRef.current(true);

    const refreshIfVisible = () => {
      if (document.visibilityState === "visible") {
        fnRef.current(false);
      }
    };

    const timer = setInterval(refreshIfVisible, intervalMs);
    window.addEventListener("focus", refreshIfVisible);
    document.addEventListener("visibilitychange", refreshIfVisible);

    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refreshIfVisible);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [intervalMs]);
}

export default useAutoRefresh;
