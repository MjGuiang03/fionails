import { SLOT_LENGTH_HOURS } from "@/config/constants";

const QUESTIONS = [
  ["How long does an appointment take?", `Each time slot is about ${SLOT_LENGTH_HOURS} hours.`],
  ["Can you come to my home?", "Yes. Choose Home service when you book and add your address."],
  [
    "Why can't I choose some times?",
    "Those times are already booked or have passed. If a booking is cancelled, its time opens again.",
  ],
  [
    "Why does a design say not available?",
    "Fionails turns a design off when she can't offer it for now. Choose another one or check back later.",
  ],
  ["How do I change or cancel my booking?", "Message Fionails on one of the social links below."],
];

export function Faq() {
  return (
    <section id="questions" aria-labelledby="faq-title" className="bg-white px-5 pb-14 md:pb-20 lg:pb-28">
      <div className="mx-auto grid max-w-[1200px] items-start gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10">
        <h2 id="faq-title" className="text-[clamp(2.5rem,5.5vw,4.25rem)] lg:sticky lg:top-24">
          Questions.
        </h2>
        <div className="divide-y divide-line border-y border-line">
          {QUESTIONS.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[clamp(1.125rem,1.7vw,1.3125rem)] font-semibold [&::-webkit-details-marker]:hidden">
                {question}
                <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-muted transition-transform group-open:rotate-45" aria-hidden="true">
                  <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </summary>
              <p className="max-w-[60ch] pb-6 text-[18px] text-muted">{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
