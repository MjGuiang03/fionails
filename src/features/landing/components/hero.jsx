import { BookButton } from "@/features/bookings/components/book-button";
import { buttonClass } from "@/components/ui/button";

// On phones and tablets the first section fills exactly one screen under the 57px nav
// (svh: the height with the browser bars showing, so nothing jumps while scrolling).
// Words and nails are centered together as one group, so any spare height splits evenly above and below.
// Desktop keeps its natural height.
export function Hero() {
  return (
    <section
      id="top"
      className="flex min-h-[calc(100svh-57px)] flex-col justify-center overflow-hidden bg-white px-5 py-[clamp(1.5rem,5svh,3rem)] text-center lg:block lg:min-h-0 lg:pt-14 lg:pb-10"
    >
      <div>
        <h1 className="text-[clamp(4.5rem,21vw,8.5rem)] leading-[0.92]">fionails</h1>
        <p className="mx-auto mt-4 max-w-[22ch] text-[clamp(1.375rem,2.8vw,2rem)] leading-tight font-medium">
          Nail extensions, done by hand.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <BookButton size="lg">Book</BookButton>
          <a href="#designs" className={buttonClass({ variant: "outline", size: "lg" })}>
            See the designs
          </a>
        </div>
      </div>
      <div className="mt-[clamp(1.25rem,5svh,3rem)] flex justify-center lg:mt-0 lg:block">
        <img
          src="/img/designs/all.svg"
          alt="Illustration of five nails, each in a different Fionails design: French tip, milky, 3D, jelly and marble"
          width="850"
          height="420"
          className="block h-auto w-[min(128%,46rem)] max-w-none shrink-0 lg:mx-auto lg:mt-10 lg:max-h-[46svh] lg:w-auto lg:max-w-full"
          fetchPriority="high"
        />
      </div>
    </section>
  );
}
