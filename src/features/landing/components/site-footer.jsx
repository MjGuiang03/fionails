export function SiteFooter() {
  return (
    <footer className="border-t border-line/70 bg-white px-5 py-8 text-[14px] text-muted">
      <div className="mx-auto max-w-[1080px]">
        <p>© {new Date().getFullYear()} Fionails. Nail pictures on this page are illustrations.</p>
      </div>
    </footer>
  );
}
