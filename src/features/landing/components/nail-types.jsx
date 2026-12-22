// The same finger twice: natural length, then with an extension. The difference is the drawing.
function Finger({ long }) {
  const nail = long
    ? "M28,92 C28,52 36,20 50,4 C64,20 72,52 72,92 C72,100 64,106 50,106 C36,106 28,100 28,92 Z"
    : "M28,92 C28,74 34,62 50,58 C66,62 72,74 72,92 C72,100 64,106 50,106 C36,106 28,100 28,92 Z";
  return (
    <svg viewBox="0 0 100 200" className="h-36 w-auto sm:h-48 lg:h-72" aria-hidden="true">
      <rect x="20" y="70" width="60" height="140" rx="30" fill="#ecd3c9" />
      <path d={nail} fill={long ? "#f6ddd5" : "#f3d9d1"} stroke="#c99e91" strokeWidth="1.5" />
      <path d="M36,92 C35,80 38,72 42,66" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

const TYPES = [
  { title: "Natural nails", text: "The design goes on your own nails, at the length you have now.", long: false },
  { title: "Extension", text: "Adds length and shape on top of your own nails, then the design goes on.", long: true },
];

export function NailTypes() {
  return (
    <section aria-labelledby="nail-types-title" className="bg-white px-5 py-14 md:py-20 lg:py-28">
      <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
        <div>
          <h2 id="nail-types-title" className="text-[clamp(2.5rem,5.5vw,4.25rem)]">
            Your length, or longer.
          </h2>
          <p className="mt-3 max-w-[28ch] text-[clamp(1.125rem,1.6vw,1.3rem)] text-muted">
            Choose natural nails or extension when you book.
          </p>
        </div>
        <div className="grid grid-cols-2 items-end gap-6 sm:gap-10">
          {TYPES.map((type) => (
            <div key={type.title} className="min-w-0">
              <div className="flex justify-center border-b border-line">
                <Finger long={type.long} />
              </div>
              <h3 className="mt-5 text-[clamp(1.375rem,2.6vw,2.25rem)] [overflow-wrap:anywhere]">{type.title}</h3>
              <p className="mt-2 max-w-[30ch] text-[clamp(1rem,1.4vw,1.1875rem)] text-muted">{type.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
