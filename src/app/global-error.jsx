"use client";

import "./fonts/font.css";
import "./globals.css";
import { StatusPage, statusLinkClass } from "@/components/status-page";

// Last resort, when even the main layout fails. It replaces the whole page, so it brings its own html and body.
export default function GlobalError() {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong — Fionails</title>
        <StatusPage
          title="Something went wrong."
          text="The page did not load properly. This is often a weak connection. Try again, and if it keeps happening, message Fionails."
          actions={
            <>
              <button type="button" onClick={() => window.location.reload()} className={statusLinkClass(true)}>
                Try again
              </button>
              <a href="/" className={statusLinkClass(false)}>
                Back to Fionails
              </a>
            </>
          }
        />
      </body>
    </html>
  );
}
