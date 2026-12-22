import { notFound } from "next/navigation";
import { getBookingByToken } from "@/features/bookings/booking.service";
import { getSettings } from "@/features/settings/settings.service";
import { MyBookingView } from "@/features/bookings/components/my-booking-view";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking — Fionails", robots: { index: false, follow: false } };

// The client's private booking page. Only someone with the link (its token) can open it.
export default async function MyBookingPage({ params }) {
  const { token } = await params;
  const booking = await getBookingByToken(token);
  if (!booking) notFound();
  return <MyBookingView booking={booking} socials={(await getSettings()).socials} />;
}
