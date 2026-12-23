import { StatusPage, statusLinkClass } from "@/components/status-page";

// Shown for any address that does not exist, and for booking links that are wrong or old.
export default function NotFound() {
  return (
    <>
      <title>Page not found — Fionails</title>
      <meta name="robots" content="noindex" />
      <StatusPage
        title="We can't find that page."
        text="The link may be mistyped or old. If it is your booking link, open it again from your email, or message Fionails."
        actions={
          <>
            <a href="/" className={statusLinkClass(true)}>
              Back to Fionails
            </a>
            <a href="/?book=1" className={statusLinkClass(false)}>
              Book an appointment
            </a>
          </>
        }
      />
    </>
  );
}
