import type { FlightDirection, TravelKind } from "./trip-request";

export type TripDraftPatch = {
  kind?: TravelKind; direction?: FlightDirection;
  origin?: string; destination?: string;
  departureDate?: string; returnDate?: string;
  checkIn?: string; checkOut?: string;
  adults?: number; children?: number; infants?: number; rooms?: number;
  budget?: string; currency?: string;
};

const digits = (text: string) => text.replace(/[٠-٩۰-۹]/g, digit => {
  const code = digit.charCodeAt(0);
  return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660);
});
const clean = (text: string) => text.trim().replace(/^[\s,:،]+|[\s,:،.!?]+$/g, "");

function calendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Limited, transparent on-device command extraction, not a language model.
 * Only explicit fields are returned; ambiguity is left for user confirmation.
 */
export function extractTripCommand(input: string): TripDraftPatch {
  const text = digits(input).replace(/٫/g, ".").replace(/٬/g, ",").slice(0, 2000);
  const patch: TripDraftPatch = {};
  const flights = /\b(flights?|airfare|plane)\b|طيران|رحلة جوية/i.test(text);
  const stays = /\b(hotels?|stays?|accommodation)\b|فندق|إقامة|اقامة/i.test(text);
  const oneWay = /\bone[- ]way\b|ذهاب فقط/i.test(text);
  const roundTrip = /\bround[- ]trip\b|ذهاب وعودة|ذهاب وعوده/i.test(text);
  // A flight + accommodation request implies the shared-trip variant.
  if (flights && stays) patch.kind = "trip";
  else if (flights || oneWay || roundTrip) patch.kind = "flight";
  else if (stays) patch.kind = "stay";
  else if (/\b(plan (?:my|a|the) trip|whole trip|complete trip)\b|رحلة كاملة|نظم.*رحل|خطط.*رحل/i.test(text)) patch.kind = "trip";
  if (oneWay) patch.direction = "one-way";
  else if (roundTrip || patch.kind === "trip") patch.direction = "round-trip";

  // Do not treat dates or amounts as locations. Commas delimit the simple route syntax.
  const place = "[\\p{L}\\p{M}][\\p{L}\\p{M} .'’\\-]{1,60}";
  const routeEn = new RegExp("\\bfrom\\s+(" + place + "?)\\s+to\\s+(" + place + "?)(?=\\s*(?:[,،;]|\\d|$|\\b(?:on|for|with|from|between|budget)\\b))", "iu");
  const routeAr = new RegExp("من\\s+(" + place + "?)\\s+(?:إلى|الى|إلي|الي)\\s+(" + place + "?)(?=\\s*(?:[,،;]|\\d|$|(?:في|لمدة|بميزانية|مع)\\s))", "u");
  const route = text.match(routeEn) ?? text.match(routeAr);
  if (route) {
    patch.origin = clean(route[1]); patch.destination = clean(route[2]);
    if (!patch.kind) patch.kind = "trip";
  } else {
    const destinationEn = new RegExp("\\b(?:destination|hotel in|stay in)\\s*:?\\s*(" + place + "?)(?=\\s*(?:[,،;]|\\d|$|\\b(?:on|for|with|from|between|budget)\\b))", "iu");
    const destinationAr = new RegExp("(?:الوجهة|فندق في|إقامة في|اقامة في)\\s*:?\\s*(" + place + "?)(?=\\s*(?:[,،;]|\\d|$|(?:في|لمدة|بميزانية|مع)\\s))", "u");
    const dest = text.match(destinationEn) ?? text.match(destinationAr);
    if (dest) patch.destination = clean(dest[1]);
  }

  const rawDates = text.match(/\b\d{4}-\d{2}-\d{2}\b/g) ?? [];
  // An invalid date is never silently discarded in favor of a later date.
  if (rawDates.length > 0 && rawDates.length <= 2 && rawDates.every(calendarDate) && patch.kind) {
    if (patch.kind !== "stay") {
      patch.departureDate = rawDates[0];
      if (rawDates.length === 2 && !oneWay) { patch.returnDate = rawDates[1]; patch.direction = "round-trip"; }
    }
    if (patch.kind !== "flight") {
      patch.checkIn = rawDates[0];
      if (rawDates.length === 2) patch.checkOut = rawDates[1];
    }
  }

  const adults = text.match(/\b(\d{1,2})\s*(?:adults?|people|travell?ers?|passengers?)\b|(\d{1,2})\s*(?:بالغين|بالغ|أشخاص|اشخاص|شخص|مسافرين|مسافر)/i);
  if (adults) patch.adults = Number(adults[1] ?? adults[2]);
  else if (/\b(?:two adults|two people|couple)\b|شخصين|بالغين اثنين/i.test(text)) patch.adults = 2;
  const children = text.match(/\b(\d{1,2})\s*(?:children|child|kids?)\b|(\d{1,2})\s*(?:أطفال|اطفال|طفل)/i);
  if (children) patch.children = Number(children[1] ?? children[2]);
  const infants = text.match(/\b(\d{1,2})\s*(?:infants?|babies)\b|(\d{1,2})\s*(?:رضع|رضيع)/i);
  if (infants) patch.infants = Number(infants[1] ?? infants[2]);
  const rooms = text.match(/\b(\d{1,2})\s*rooms?\b|(\d{1,2})\s*(?:غرف|غرفة)/i);
  if (rooms) patch.rooms = Number(rooms[1] ?? rooms[2]);

  // Accept only amounts explicitly marked as an overall budget.
  const budget = text.match(/(?:\bbudget\b|الميزانية|ميزانية|بميزانية)\s*[:=]?\s*(?:of\s+)?(?:(AED|USD|EUR|GBP|SAR)\s*)?(\d+(?:,\d{3})*(?:\.\d{1,2})?)\s*(AED|USD|EUR|GBP|SAR|درهم|ريال|دولار|يورو)?/i);
  if (budget) {
    const currencies: Record<string,string> = { "درهم":"AED", "ريال":"SAR", "دولار":"USD", "يورو":"EUR" };
    const amount = budget[2].replace(/,/g, "");
    patch.budget = amount;
    const explicitCurrency = budget[1] ?? budget[3];
    if (explicitCurrency) patch.currency = currencies[explicitCurrency] ?? explicitCurrency.toUpperCase();
  }
  return patch;
}
