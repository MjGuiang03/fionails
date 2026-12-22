import { CURRENCY, LOCALE } from "../config/constants.js";

const formatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});

// 450 -> "₱450". null/undefined -> "" (no price set).
export const formatPrice = (value) =>
  value === null || value === undefined || value === "" ? "" : formatter.format(Number(value));
