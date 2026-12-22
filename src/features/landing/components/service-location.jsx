const PLACES = [
  {
    title: "Home service",
    text: "Fionails comes to your place. Add your address when you book.",
    icon: "M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-5.5h-5V21H5a1 1 0 0 1-1-1z",
  },
  {
    title: "Home based",
    text: "You come to Fionails' place for your appointment.",
    icon: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  },
];

export function ServiceLocation() {
  return (
    <section id="home-service" aria-labelledby="where-title" className="bg-white px-5 pb-14 md:pb-20 lg:pb-28">
      <div className="mx-auto max-w-[1200px]">
        <h2 id="where-title" className="text-[clamp(2.5rem,5.5vw,4.25rem)]">
          Your place or hers.
        </h2>
        <dl className="mt-6 border-t border-ink lg:mt-10">
          {PLACES.map((place) => (
            <div
              key={place.title}
              className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3 gap-y-1 border-b border-line py-5 sm:grid-cols-[3rem_minmax(0,5fr)_minmax(0,6fr)] sm:items-baseline sm:gap-6"
            >
              <svg viewBox="0 0 24 24" className="size-7 self-center text-rose sm:size-9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                <path d={place.icon} />
              </svg>
              <dt className="font-title text-[clamp(1.875rem,3.6vw,2.75rem)] leading-none font-[575] tracking-[-0.03em]">{place.title}</dt>
              <dd className="col-start-2 max-w-[36ch] sm:col-start-auto text-[clamp(1.0625rem,1.5vw,1.25rem)] text-muted">{place.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
