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

// Served as a cached page, so visitors get it instantly, without waiting for the server or database.
// Admin changes to designs and settings refresh it at once (revalidatePath in their services);
// the hourly refresh is only a safety net. Open times are always loaded live by the booking form.
export const revalidate = 3600;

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
