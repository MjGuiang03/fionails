import { BookButton } from "@/features/bookings/components/book-button";

const LINKS = [
  { href: "#designs", label: "Designs" },
  { href: "#home-service", label: "Home service" },
  { href: "#questions", label: "Questions" },
];

export function SiteNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-[1080px] items-center justify-between gap-6 px-5">
        <a href="#top" rel="home" className="font-title text-[24px] font-[575] tracking-[-0.03em] text-ink">
          fionails
        </a>
        <ul className="hidden items-center gap-8 text-[15px] text-ink/80 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-ink">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <BookButton size="sm">Book</BookButton>
      </nav>
    </header>
  );
}
