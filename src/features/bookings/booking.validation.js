import { canPickColor } from "@/features/designs/design-colors";
import { NAIL_TYPES, LOCATIONS } from "@/config/constants";
import { isISODate, isTime } from "@/lib/dates";
import { safeText } from "@/lib/text";

// A downpayment is asked for when the nail tech set an amount above zero.
export const needsDownpayment = (payment) => Number(payment?.amount) > 0;

// Name: letters (any language, so ñ and é work), spaces, and . ' - for names like "Ma. Dela Cruz-O'Neil".
export const NAME_MAX = 50;
const NAME_PATTERN = /^\p{L}[\p{L}\s.'-]*$/u;
export const cleanNameInput = (value) => value.replace(/[^\p{L}\s.'-]/gu, "").replace(/\s{2,}/g, " ").slice(0, NAME_MAX);

// Mobile: Philippine number, 11 digits starting with 09.
export const PHONE_LENGTH = 11;
const PHONE_PATTERN = /^09\d{9}$/;
// Keeps digits only. A pasted +63 917… becomes 0917….
export const cleanPhoneInput = (value) => {
  const digits = value.replace(/\D/g, "");
  const local = /^\s*\+?63/.test(value) && digits.length > PHONE_LENGTH - 1 ? `0${digits.slice(2)}` : digits;
  return local.slice(0, PHONE_LENGTH);
};

// Address: letters, numbers, spaces and the marks addresses use: , . # - / ' ( ) &.
// Must name a place (some letters), not only numbers. Example: "Blk 5 Lot 12, Brgy. San Isidro, Antipolo".
export const ADDRESS_MIN = 10;
export const ADDRESS_MAX = 200;
const ADDRESS_PATTERN = /^[\p{L}\d\s,.#\/'()&-]+$/u;
export const cleanAddressInput = (value) =>
  value.replace(/[^\p{L}\d\s,.#\/'()&-]/gu, "").replace(/\s{2,}/g, " ").slice(0, ADDRESS_MAX);

// Email: optional, for the confirmation message.
export const EMAIL_MAX = 120;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Screenshot: an image the server can store (see lib/uploads.js).
const PROOF_PATTERN = /^data:image\/(jpeg|png|webp);base64,/;

const clean = (value, max) => safeText(value, max);

// Returns { data, errors }. errors maps field name to a message the client can show.
// Pass the chosen design to also check its color (both the browser and the server do this).
// Pass payment (settings.payment) to require the downpayment screenshot when a downpayment is set.
const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

export function validateBookingInput(input, { slots, design, payment }) {
  const data = {
    designId: clean(input?.designId, 80),
    colorId: clean(input?.colorId, 40),
    name: clean(input?.name, 120).replace(/\s+/g, " "),
    phone: cleanPhoneInput(clean(input?.phone, 24)),
    date: clean(input?.date, 10),
    time: clean(input?.time, 5),
    nailType: clean(input?.nailType, 20),
    location: clean(input?.location, 20),
    address: clean(input?.address, 300).replace(/\s+/g, " "),
    email: clean(input?.email, EMAIL_MAX + 1).toLowerCase(),
    // Random id the browser picks for one booking attempt, so sending it again cannot book twice.
    requestId: typeof input?.requestId === "string" && REQUEST_ID_PATTERN.test(input.requestId) ? input.requestId : "",
  };
  const errors = {};

  if (!data.designId) errors.designId = "Choose a design.";
  if (design?.colors?.length && !canPickColor(design, data.colorId)) {
    errors.colorId = design.colors.some((c) => c.id === data.colorId)
      ? "That color is not available right now. Choose another."
      : "Choose a color.";
  }
  if (!design?.colors?.length) data.colorId = "";
  if (!NAIL_TYPES.some((t) => t.value === data.nailType)) errors.nailType = "Choose natural nails or extension.";
  if (!LOCATIONS.some((l) => l.value === data.location)) errors.location = "Choose home service or home based.";
  if (data.location === "home-service") {
    const letters = (data.address.match(/\p{L}/gu) || []).length;
    if (!data.address) errors.address = "Add the address where Fionails should go.";
    else if (data.address.length > ADDRESS_MAX) errors.address = `Keep the address to ${ADDRESS_MAX} characters.`;
    else if (!ADDRESS_PATTERN.test(data.address)) {
      errors.address = "Use letters, numbers and , . # - / ' ( ) & only.";
    } else if (data.address.length < ADDRESS_MIN || letters < 3) {
      errors.address = "Add the full address: street, barangay and city.";
    }
  }
  if (data.location !== "home-service") data.address = "";
  if (!isISODate(data.date)) errors.date = "Choose a date.";
  if (!isTime(data.time) || !slots.includes(data.time)) errors.time = "Choose an open time.";
  if (data.name.length < 2) errors.name = "Add your name.";
  else if (data.name.length > NAME_MAX) errors.name = `Keep your name to ${NAME_MAX} characters.`;
  else if (!NAME_PATTERN.test(data.name)) errors.name = "Use letters only. Spaces, . ' and - are fine.";
  if (data.email && (data.email.length > EMAIL_MAX || !EMAIL_PATTERN.test(data.email))) {
    errors.email = "Check your email, for example name@gmail.com. Or leave it empty.";
  }
  if (!data.phone) errors.phone = "Add your mobile number.";
  else if (!PHONE_PATTERN.test(data.phone)) errors.phone = "Enter an 11-digit mobile number starting with 09.";
  if (needsDownpayment(payment)) {
    const proof = typeof input?.paymentProof === "string" ? input.paymentProof : "";
    if (!proof) errors.paymentProof = "Upload a screenshot of your downpayment.";
    else if (!PROOF_PATTERN.test(proof)) errors.paymentProof = "The screenshot must be an image (JPG, PNG or WebP).";
    else data.paymentProof = proof;
  }

  return { data, errors };
}
