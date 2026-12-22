import Link from "next/link";
import { MONTHS } from "@/lib/dates";
import { formatPrice } from "@/lib/money";

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// The month at a glance, most important first:
//   1. money earned (finished nails), then money still to collect
//   2. bookings, with how many are finished
//   3. downpayments, with a shortcut to the ones waiting to be checked
export function MonthCards({ stats }) {
  const monthName = stats ? MONTHS[stats.month] : "";
  const card = stats?.card;
  const money = stats?.money;
  const peso = (value) => (money ? formatPrice(value) : "–");
  const finishedShare = card?.total ? Math.round((card.finished / card.total) * 100) : 0;

  return (
    <section aria-labelledby="month-title" className="admin-card p-4 sm:p-6">
      <h2 id="month-title" className="text-[22px]">
        {monthName ? `${monthName} ${stats.year}` : "This month"}
      </h2>

      {/* 1. Money */}
      <dl className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl bg-rose-soft p-4 ring-1 ring-inset ring-rose/15">
          <dt className="text-[14px] font-semibold text-rose-dark">Earned</dt>
          <dd>
            <span className="mt-1 block font-title text-[40px] leading-none font-[575] tracking-[-0.03em] tabular-nums">
              {peso(money?.earned)}
            </span>
            <span className="mt-2 block text-[13px] text-muted">
              {card ? `From ${plural(card.finished, "finished booking")}` : "\u00a0"}
            </span>
          </dd>
        </div>
        <div className="rounded-2xl bg-tile p-4 ring-1 ring-inset ring-line/70">
          <dt className="text-[14px] font-semibold">To collect</dt>
          <dd>
            <span className="mt-1 block font-title text-[28px] leading-none font-[575] tracking-[-0.03em] tabular-nums">
              {peso(money?.toCollect)}
            </span>
            <span className="mt-2 block text-[13px] text-muted">
              {card ? `${plural(card.upcoming, "booking")} still to do, after downpayments` : "\u00a0"}
            </span>
          </dd>
        </div>
      </dl>

      {/* 2. Bookings */}
      <div className="mt-5">
        <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span>
            <span className="font-title text-[24px] font-[575] tracking-[-0.03em] tabular-nums">{card?.total ?? "–"}</span>{" "}
            <span className="text-[15px] font-semibold">bookings</span>
          </span>
          <span className="text-[14px] text-muted tabular-nums">
            {card ? `${card.finished} finished · ${card.upcoming} to do · ${card.cancelled} cancelled` : ""}
          </span>
        </p>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-tile ring-1 ring-inset ring-line/70"
          role="img"
          aria-label={card ? `${finishedShare}% of this month's bookings are finished` : "Loading"}
        >
          <div className="h-full rounded-full bg-rose" style={{ width: `${finishedShare}%` }} />
        </div>
      </div>

      {/* 3. Downpayments */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-4 text-[14px]">
        <p>
          <span className="font-semibold">Downpayments</span>{" "}
          <span className="text-muted tabular-nums">
            {peso(money?.downpayments)} verified
            {money?.toCheckCount ? ` · ${peso(money.toCheck)} waiting (${money.toCheckCount})` : ""}
          </span>
        </p>
        {money?.toCheckCount > 0 && (
          <Link
            href="/admin/payments"
            className="rounded-full bg-ink px-3.5 py-1.5 text-[14px] font-medium text-white hover:bg-black"
          >
            Check {plural(money.toCheckCount, "payment")}
          </Link>
        )}
      </div>
    </section>
  );
}
