import Link from "next/link";

export const metadata = {
  title: "Privacy notice — Fionails",
  description: "What Fionails collects when you book, why, who sees it, and how to have it deleted.",
};

const SECTIONS = [
  {
    title: "What we collect",
    items: [
      "Your name and mobile number, so Fionails can confirm and reach you.",
      "Your email, only if you give it, to send your booking details and link.",
      "Your address, only for home service, so Fionails knows where to go.",
      "Your booking: design, color, natural nails or extension, date and time.",
      "Your downpayment screenshot, to check that the payment came in.",
      "Your feedback, if you leave a rating or comment after your appointment.",
    ],
  },
  {
    title: "Why we use it",
    items: [
      "To schedule your appointment and keep that time for you.",
      "To check your downpayment.",
      "To contact you about your booking, for example if something changes.",
      "To improve the service from your feedback.",
    ],
    note: "We do not sell your details, use them for ads, or share them with anyone else for their own use.",
  },
  {
    title: "Who sees it",
    items: [
      "Only the Fionails nail tech, through a password-protected admin page.",
      "Your payment screenshot is never public: only the admin page can open it.",
      "To run the site we use these services, which store or carry your details for us: MongoDB Atlas (database), Vercel (hosting), Gmail (confirmation emails) and Telegram (booking alerts sent to the nail tech).",
    ],
  },
  {
    title: "How long we keep it",
    items: [
      "Your booking stays while it is active and afterward for our records and the business totals.",
      "Ask anytime and we will delete your details, your payment screenshot and your feedback.",
    ],
  },
  {
    title: "Your rights",
    items: [
      "Under the Philippine Data Privacy Act of 2012 (RA 10173) you can ask to see the details we hold about you, correct them, or have them deleted, and you can object to how we use them.",
      "To do any of this, message Fionails on social media (links at the bottom of the home page). We will answer as soon as we can.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-[680px] px-5 py-12 sm:py-16">
      <Link href="/" className="font-title text-[24px] font-[575] tracking-[-0.03em] text-ink">
        fionails
      </Link>
      <h1 className="mt-8 text-[clamp(2.25rem,6vw,3.25rem)] leading-[1.02]">Privacy notice</h1>
      <p className="mt-4 text-[17px] text-muted">
        When you book with Fionails, you give us some personal details. This page explains what we collect, why, who
        sees it, and how to have it deleted.
      </p>

      {SECTIONS.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="text-[24px]">{section.title}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-[16px] leading-relaxed">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {section.note && <p className="mt-3 text-[16px] leading-relaxed">{section.note}</p>}
        </section>
      ))}

      <p className="mt-12 border-t border-line pt-6 text-[14px] text-muted">
        <Link href="/" className="text-rose hover:underline">
          Back to Fionails
        </Link>
      </p>
    </main>
  );
}
