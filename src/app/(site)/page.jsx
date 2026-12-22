import { listDesigns } from "@/features/designs/design.service";
import { getSettings } from "@/features/settings/settings.service";
import { BookingProvider } from "@/features/bookings/booking-context";
import { SwatchBook } from "@/features/designs/components/swatch-book";
import { SiteNav } from "@/features/landing/components/site-nav";
import { Hero } from "@/features/landing/components/hero";
import { CloseUp } from "@/features/landing/components/close-up";
import { NailTypes } from "@/features/landing/components/nail-types";
import { ServiceLocation } from "@/features/landing/components/service-location";
import { HowItWorks } from "@/features/landing/components/how-it-works";
import { Faq } from "@/features/landing/components/faq";
import { ClosingCta } from "@/features/landing/components/closing-cta";
import { SiteFooter } from "@/features/landing/components/site-footer";

// Read fresh data on every request, so admin changes show right away.
export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [designs, settings] = await Promise.all([listDesigns(), getSettings()]);

  return (
    <BookingProvider designs={designs} settings={settings}>
      <SiteNav />
      <main>
        <Hero />
        <SwatchBook />
        <CloseUp />
        <NailTypes />
        <ServiceLocation />
        <HowItWorks />
        <Faq />
        <ClosingCta socials={settings.socials} />
      </main>
      <SiteFooter />
    </BookingProvider>
  );
}
