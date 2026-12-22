"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";

// Taken times for `days` days from `from`. Refetches when inputs change, on an interval,
// when `version` changes (after a booking), and when the tab becomes visible again.
export function useAvailability({ from, days = 1, enabled = true, refreshMs = 30000, version = 0 }) {
  const [state, setState] = useState({ taken: {}, slots: [], loading: true, error: "" });

  const refresh = useCallback(async () => {
    if (!from) return;
    try {
      const data = await api(`/api/availability?from=${from}&days=${days}`);
      setState({ taken: data.taken, slots: data.slots, loading: false, error: "" });
    } catch (err) {
      setState((prev) => ({ ...prev, loading: false, error: err.message }));
    }
  }, [from, days]);

  useEffect(() => {
    if (!enabled) return undefined;
    refresh();
    const timer = setInterval(refresh, refreshMs);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled, refresh, refreshMs, version]);

  return { ...state, refresh };
}
