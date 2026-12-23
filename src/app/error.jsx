"use client";

import { startTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { StatusPage, statusLinkClass } from "@/components/status-page";

// Shown when a page fails to load or breaks while open. "Try again" reloads it from the server.
export default function ErrorPage({ error, reset }) {
  const router = useRouter();
  useEffect(() => {
    console.error("[page]", error);
  }, [error]);

  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <StatusPage
      title="Something went wrong."
      text="The page did not load properly. This is often a weak connection. Try again, and if it keeps happening, message Fionails."
      actions={
        <>
          <button type="button" onClick={retry} className={statusLinkClass(true)}>
            Try again
          </button>
          <a href="/" className={statusLinkClass(false)}>
            Back to Fionails
          </a>
        </>
      }
    />
  );
}
