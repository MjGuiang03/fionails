// Numbers for the admin cards and chart. Server only.
import { bookingRepo } from "@/lib/db";
import { BOOKING_STATUS, PAYMENT_STATUS } from "@/config/constants";
import { MONTHS, isISODate, todayISO } from "@/lib/dates";

const DAY_MS = 24 * 60 * 60 * 1000;
const short = (month) => MONTHS[month].slice(0, 3);
// Days since Jan 1 of the same year (Jan 1 = 0). UTC math so daylight saving never shifts a day.
const dayOfYear = (y, m, d) => Math.round((Date.UTC(y, m, d) - Date.UTC(y, 0, 1)) / DAY_MS);
const fromDayOfYear = (y, n) => {
  const date = new Date(Date.UTC(y, 0, 1) + n * DAY_MS);
  return { month: date.getUTCMonth(), day: date.getUTCDate() };
};
const daysInMonth = (y, m) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();

// The chart grows with the year, so early in the year it still has enough bars to read:
//   current year, January          -> one bar per day of January
//   current year, February - March -> one bar per week (7-day blocks from Jan 1) up to the end of this month
//   current year, April onward     -> one bar per month, January up to this month (or a later booked month)
//   any past or future year        -> twelve months
// Each point: { label (axis), name (tooltip and table), count }.
function chartBuckets(y, today, bookedMonths) {
  const [ty, tm] = today.split("-").map(Number);
  const isCurrentYear = y === ty;
  const thisMonth = tm - 1;

  if (isCurrentYear && thisMonth === 0) {
    const points = Array.from({ length: 31 }, (_, i) => ({ label: String(i + 1), name: `January ${i + 1}`, count: 0 }));
    return { unit: "day", range: `January ${y}`, points, indexOf: (m, d) => (m === 0 ? d - 1 : -1) };
  }

  if (isCurrentYear && thisMonth <= 2) {
    const lastDay = dayOfYear(y, thisMonth, daysInMonth(y, thisMonth));
    const points = Array.from({ length: Math.floor(lastDay / 7) + 1 }, (_, i) => {
      const start = fromDayOfYear(y, i * 7);
      const end = fromDayOfYear(y, Math.min(i * 7 + 6, lastDay));
      return {
        label: `${short(start.month)} ${start.day}`,
        name: `${short(start.month)} ${start.day} – ${short(end.month)} ${end.day}`,
        count: 0,
      };
    });
    return {
      unit: "week",
      range: `January to ${MONTHS[thisMonth]} ${y}`,
      points,
      indexOf: (m, d) => {
        const n = dayOfYear(y, m, d);
        return n <= lastDay ? Math.floor(n / 7) : -1;
      },
    };
  }

  const lastMonth = isCurrentYear ? Math.max(thisMonth, ...bookedMonths) : 11;
  const points = Array.from({ length: lastMonth + 1 }, (_, m) => ({ label: short(m), name: `${MONTHS[m]} ${y}`, count: 0 }));
  return {
    unit: "month",
    range: lastMonth === 11 ? String(y) : `January to ${MONTHS[lastMonth]} ${y}`,
    points,
    indexOf: (m) => (m <= lastMonth ? m : -1),
  };
}

export async function getStats(year, month, today) {
  const now = isISODate(today) ? today : todayISO();
  const y = Number(year) || Number(now.slice(0, 4));
  const asked = month === undefined || month === null || month === "" ? NaN : Number(month);
  const m = Number.isInteger(asked) && asked >= 0 && asked <= 11 ? asked : Number(now.slice(5, 7)) - 1; // 0-11
  const rows = await bookingRepo.list({ year: y });
  const counted = rows.filter((b) => b.status !== BOOKING_STATUS.CANCELLED); // the chart leaves out cancelled

  const { indexOf, ...chart } = chartBuckets(y, now, counted.map((b) => Number(b.date.slice(5, 7)) - 1));
  for (const b of counted) {
    const index = indexOf(Number(b.date.slice(5, 7)) - 1, Number(b.date.slice(8, 10)));
    if (index >= 0) chart.points[index].count += 1;
  }

  const card = { total: 0, finished: 0, upcoming: 0, cancelled: 0 };
  // Money for the month, in pesos. Prices are the ones saved on each booking when it was made.
  //   earned:        full price of finished bookings
  //   toCollect:     price of bookings still to do, minus their verified downpayments
  //   downpayments:  verified downpayments (cancelled bookings included: the money came in)
  //   toCheck:       downpayments sent but not checked yet, with how many
  const money = { earned: 0, toCollect: 0, downpayments: 0, toCheck: 0, toCheckCount: 0 };
  const monthKey = `${y}-${String(m + 1).padStart(2, "0")}`;
  for (const b of rows) {
    if (!b.date.startsWith(monthKey)) continue;
    const price = Number(b.price) || 0;
    const paid = b.payment?.status === PAYMENT_STATUS.VERIFIED ? Number(b.payment.amount) || 0 : 0;
    if (paid) money.downpayments += paid;
    if (b.payment?.status === PAYMENT_STATUS.PENDING && b.status !== BOOKING_STATUS.CANCELLED) {
      money.toCheck += Number(b.payment.amount) || 0;
      money.toCheckCount += 1;
    }
    if (b.status === BOOKING_STATUS.CANCELLED) card.cancelled += 1;
    else {
      card.total += 1;
      if (b.status === BOOKING_STATUS.DONE) {
        card.finished += 1;
        money.earned += price;
      } else {
        card.upcoming += 1;
        money.toCollect += Math.max(0, price - paid);
      }
    }
  }

  const years = new Set(await bookingRepo.years());
  years.add(Number(now.slice(0, 4)));

  return { year: y, month: m, card, money, chart, years: [...years].sort((a, b) => b - a) };
}
