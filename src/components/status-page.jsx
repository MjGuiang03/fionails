import { buttonClass } from "@/components/ui/button";

// Full-page message for "not found" and "something went wrong", in the site's look.
// actions: buttons or links, the first one is the main action.
export function StatusPage({ title, text, actions }) {
  return (
    <main className="flex min-h-svh flex-col px-5 py-6">
      <a href="/" className="font-title text-[24px] font-[575] tracking-[-0.03em] text-ink">
        fionails
      </a>
      <div className="mx-auto flex w-full max-w-[560px] flex-1 flex-col justify-center py-16 text-center">
        <h1 className="text-[clamp(2.25rem,8vw,3.5rem)] leading-[1.02]">{title}</h1>
        <p className="mt-5 text-[18px] text-muted">{text}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">{actions}</div>
      </div>
    </main>
  );
}

export const statusLinkClass = (main) => buttonClass({ variant: main ? "primary" : "quiet", size: "lg" });
