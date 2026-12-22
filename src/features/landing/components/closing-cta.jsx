"use client";

import { buttonClass } from "@/components/ui/button";
import { BookButton } from "@/features/bookings/components/book-button";
import { useBooking } from "@/features/bookings/booking-context";
import { NailArtImage } from "@/features/designs/components/nail-art-image";
import { SocialLinks } from "@/features/settings/components/social-links";

// Brings back the look chosen in the swatch book, right next to the final Book button.
export function ClosingCta({ socials }) {
  const { designs, look } = useBooking();
  const design = designs.find((d) => d.id === look.designId) ?? designs[0];
  const color = design?.colors?.find((c) => c.id === look.colorId);
  const name = design ? (color ? `${design.name} in ${color.name}` : design.name) : "";
  const bookable = design?.available;

  return (
    <section aria-labelledby="closing-title" className="bg-blush px-5 py-14 md:py-20 lg:py-28">
      <div className="mx-auto grid max-w-[1200px] items-center gap-6 md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:gap-10">
        {design && (
          <div className="order-2 mx-auto w-full max-w-[26rem] md:order-1 md:max-w-none">
            <NailArtImage design={design} color={color?.hex} label={`Illustration: ${name}`} />
          </div>
        )}
        <div className="order-1 md:order-2">
          <h2 id="closing-title" className="text-[clamp(2.75rem,6vw,4.75rem)]">
            Your next set starts here.
          </h2>
          {design && (
            <p className="mt-4 text-[clamp(1.125rem,1.6vw,1.3rem)] text-muted">
              Your pick: <span className="font-semibold text-ink">{name}</span>
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            {bookable ? (
              <BookButton size="lg" designId={design.id} colorId={color?.id}>
                Book this look
              </BookButton>
            ) : (
              <BookButton size="lg">Book</BookButton>
            )}
            <a href="#designs" className={buttonClass({ variant: "link" })}>
              Change the look
            </a>
          </div>
          <p className="mt-8 text-muted lg:mt-12">Questions first? Message Fionails.</p>
          <SocialLinks socials={socials} className="mt-4" />
        </div>
      </div>
    </section>
  );
}
