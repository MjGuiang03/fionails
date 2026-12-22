"use client";

import { useBooking } from "@/features/bookings/booking-context";
import { NailArtImage } from "@/features/designs/components/nail-art-image";

// One nail at a large scale next to the whole set, both in the look chosen in the swatch book.
// Phones and tablets show the two side by side; desktops hang the large nail low on the right.
export function CloseUp() {
  const { designs, look } = useBooking();
  const design = designs.find((d) => d.id === look.designId) ?? designs[0];
  if (!design) return null;
  const color = design.colors?.find((c) => c.id === look.colorId);
  const name = color ? `${design.name} in ${color.name}` : design.name;

  const wholeSet = (
    <div className="rounded-[20px] bg-white p-3 sm:p-4 lg:rounded-[24px]">
      <NailArtImage design={design} color={color?.hex} label={`Illustration: the whole set of ${name}`} />
      <p className="mt-1 text-[13px] text-muted sm:text-[14px]">The whole set</p>
    </div>
  );

  return (
    <section aria-labelledby="close-up-title" className="overflow-hidden bg-blush px-5 py-14 md:py-20 lg:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-10">
        <div className="lg:self-start">
          <h2 id="close-up-title" className="text-[clamp(2.5rem,5.5vw,4.25rem)]">
            Up close.
          </h2>
          <p className="mt-3 max-w-[34ch] text-[clamp(1.0625rem,1.6vw,1.3rem)] text-muted">
            {name}, one nail enlarged so you can see the finish. Change the look above and this changes too.
          </p>
          <div className="mt-10 hidden max-w-[22rem] lg:block">{wholeSet}</div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.62fr)] items-end gap-5 sm:gap-8 lg:block">
          <div className="lg:hidden">{wholeSet}</div>
          <div className="mx-auto w-full max-w-[9rem] sm:max-w-[13rem] lg:max-w-[22rem]">
            <NailArtImage design={design} color={color?.hex} layout="single" label={`Illustration: one nail of ${name}, enlarged`} />
          </div>
        </div>
      </div>
    </section>
  );
}
