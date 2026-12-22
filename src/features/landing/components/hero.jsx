import { BookButton } from "@/features/bookings/components/book-button";
import { buttonClass } from "@/components/ui/button";

export function Hero() {
  return (
    <section id="top" className="overflow-hidden bg-white px-5 pt-12 pb-10 text-center sm:pt-14">
      <h1 className="text-[clamp(4.25rem,12vw,8.5rem)] leading-[0.92]">fionails</h1>
      <p className="mx-auto mt-4 max-w-[22ch] text-[clamp(1.375rem,2.8vw,2rem)] leading-tight font-medium">
        Nail extensions, done by hand.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <BookButton size="lg">Book</BookButton>
        <a href="#designs" className={buttonClass({ variant: "outline", size: "lg" })}>
          See the designs
        </a>
      </div>
      <img
        src="/img/designs/all.svg"
        alt="Illustration of five nails, each in a different Fionails design: French tip, milky, 3D, jelly and marble"
        width="850"
        height="420"
        className="mx-auto mt-8 block h-auto max-h-[46svh] w-auto max-w-full sm:mt-10"
        fetchPriority="high"
      />
    </section>
  );
}
