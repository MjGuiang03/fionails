"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useBooking } from "@/features/bookings/booking-context";
import { ColorPicker } from "@/features/bookings/components/color-picker";
import { NailArtImage } from "./nail-art-image";
import { firstAvailableColorId } from "../design-colors";

// The designs as a swatch book: pick a design from the row, then a color, and the preview redraws.
export function SwatchBook() {
  const { designs, look, setLook, openBooking } = useBooking();
  const design = designs.find((d) => d.id === look.designId) ?? designs[0];
  const color = design?.colors?.find((c) => c.id === look.colorId);
  const rowRef = useRef(null);

  // Keep the chosen design visible in the sideways-scrolling row (phones), without moving the page.
  useEffect(() => {
    const row = rowRef.current;
    const active = row?.querySelector("[aria-pressed=true]");
    if (!row || !active || row.scrollWidth <= row.clientWidth) return;
    const left = active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2;
    row.scrollTo({ left, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [design?.id]);

  if (!design) {
    return (
      <section id="designs" className="px-5 py-24 text-center">
        <h2 className="text-[40px]">New designs are on the way.</h2>
      </section>
    );
  }

  const choose = (next) => setLook({ designId: next.id, colorId: firstAvailableColorId(next) });
  const caption = color ? `${design.name} in ${color.name}` : design.name;

  return (
    <section id="designs" aria-labelledby="designs-title" className="bg-white pt-14 pb-16 md:pt-20 md:pb-20 lg:pt-28 lg:pb-32">
      <div className="mx-auto max-w-[1200px] px-5">
        <h2 id="designs-title" className="max-w-[40rem] text-[clamp(2.125rem,5.5vw,4.25rem)]">
          Choose a design, then a color.
        </h2>
        <p className="mt-3 text-[clamp(1.125rem,1.6vw,1.3rem)] text-muted">
          Tap through the five sets. The nails change as you pick.
        </p>
      </div>

      {/* Design options in one row of names. Scrolls sideways on small screens. */}
      <div className="mx-auto mt-7 max-w-[1200px] sm:px-5 lg:mt-10">
        <ul
          ref={rowRef}
          aria-label="Designs"
          className="relative flex gap-2.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:flex-wrap sm:px-0"
        >
          {designs.map((item) => {
            const active = item.id === design.id;
            return (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => choose(item)}
                  aria-pressed={active}
                  className={`inline-flex min-h-12 items-center gap-2 rounded-full px-5 text-[17px] font-semibold whitespace-nowrap transition-colors ${
                    active ? "bg-ink text-white" : "bg-tile text-ink hover:bg-[#e8e8ed]"
                  }`}
                >
                  {item.name}
                  {!item.available && <span className={`text-[14px] font-normal ${active ? "text-white/70" : "text-muted"}`}>· Not available</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mx-auto mt-6 grid max-w-[1200px] items-start gap-6 px-5 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:gap-8 lg:mt-10 lg:gap-14">
        <figure>
          <div className="overflow-hidden rounded-[28px] bg-blush px-[4%] pt-[3%] pb-[2%] sm:rounded-[36px]">
            <NailArtImage
              design={design}
              color={color?.hex}
              label={`Illustration: ${caption}`}
              className={design.available ? "" : "opacity-50 grayscale"}
            />
          </div>
          <figcaption className="mt-3 flex justify-between gap-4 text-[15px] text-muted" aria-live="polite">
            <span className="font-semibold text-ink">{caption}</span>
            <span>Illustration</span>
          </figcaption>
        </figure>

        <div className="space-y-5 lg:space-y-6 lg:pt-4">
          <div>
            <h3 className="text-[clamp(2rem,3.4vw,2.75rem)]">{design.name}</h3>
            <p className="mt-2 text-[17px] text-muted">{design.description}</p>
          </div>
          {design.available ? (
            <>
              <ColorPicker
                design={design}
                value={look.colorId}
                onChange={(colorId) => setLook({ designId: design.id, colorId })}
              />
              <Button size="lg" onClick={() => openBooking({ designId: design.id, colorId: look.colorId })}>
                Book {caption}
              </Button>
            </>
          ) : (
            <p className="font-semibold">Not available right now. Choose another design.</p>
          )}
        </div>
      </div>
    </section>
  );
}
