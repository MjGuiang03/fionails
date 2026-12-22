"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";

// Same as api(), but sends the nail tech back to the login page when her session has ended.
export function useAdminApi() {
  const router = useRouter();
  return useCallback(
    async (url, options) => {
      try {
        return await api(url, options);
      } catch (err) {
        if (err.status === 401) router.replace("/admin/login");
        throw err;
      }
    },
    [router]
  );
}
