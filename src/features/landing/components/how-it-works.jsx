const STEPS = [
  ["Choose a design and a color.", "Tap their pictures in the booking form."],
  ["Natural nails or extension.", "Then home service or home based."],
  ["Pick a day and an open time.", "Times someone already booked show as Booked."],
  ["Get your thank-you.", "Follow Fionails for updates about your appointment."],
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="bg-white px-5 py-14 md:py-20 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <h2 id="how-title" className="max-w-[14ch] text-[clamp(2.5rem,5.5vw,4.25rem)]">
          Booking takes a minute.
        </h2>
        <ol className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:gap-x-8 lg:mt-12 lg:grid-cols-4 lg:gap-x-10">
          {STEPS.map(([lead, rest]) => (
            <li key={lead} className="border-t border-ink pt-5">
              <p className="font-title text-[clamp(1.125rem,2.2vw,1.875rem)] leading-[1.08] font-[575] tracking-[-0.025em]">{lead}</p>
              <p className="mt-2 text-[15px] text-muted sm:text-[17px]">{rest}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
