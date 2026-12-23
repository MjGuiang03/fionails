export function SiteFooter() {
  return (
    <footer className="border-t border-line/70 bg-white px-5 py-8 text-[14px] text-muted">
      <div className="mx-auto max-w-[1080px]">
        <p>
          © {new Date().getFullYear()} Fionails. Nail pictures on this page are illustrations.{" "}
          <a href="/privacy" className="text-ink underline-offset-2 hover:underline">
            Privacy notice
          </a>
        </p>
      </div>
    </footer>
  );
}
