/**
 * Provider-independent discovery contract.
 * No demo inventory, booking, payment, price defaults or provider credentials.
 * UI and AI adapters may both construct the same validated request.
 */
export type TravelKind = "flight" | "stay" | "trip";
export type FlightDirection = "one-way" | "round-trip";
export type Language = "en" | "ar";
export type DiscoveryService = "flight" | "stay";

export type TripRequest = {
  kind: TravelKind;
  language: Language;
  currency: string;
  destination: string;
  origin?: string;
  flight?: {
    direction: FlightDirection;
    departureDate: string;
    returnDate?: string;
    adults: number;
    children: number;
    infants: number;
  };
  stay?: { checkIn: string; checkOut: string; rooms: number; adults: number; children: number; infants: number };
  budgetMinor?: number;
};

export type Issue = { field: string; code: "required" | "invalid" | "past" | "order" | "mismatch" };
export type ValidationResult = { ok: true; value: TripRequest } | { ok: false; issues: Issue[] };

type Obj = Record<string, unknown>;
const object = (value: unknown): Obj | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? value as Obj : undefined;
const text = (value: unknown): string => typeof value === "string" ? value.trim() : "";
const whole = (value: unknown, min: number, max: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
const numericValue = (value: unknown): number => typeof value === "number" ? value : 0;
function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
function validPlace(value: string): boolean {
  return value.length >= 2 && value.length <= 120 && !/[\u0000-\u001f\u007f]/.test(value);
}
function validCurrency(value: string): boolean {
  return /^[A-Z]{3}$/.test(value) && (
    typeof Intl.supportedValuesOf !== "function" ||
    Intl.supportedValuesOf("currency").includes(value)
  );
}

/** today is an explicit ISO calendar date from the user's locale, not server UTC. */
export function validateTripRequest(input: unknown, today: string): ValidationResult {
  if (!validDate(today)) throw new TypeError("today must be a valid ISO calendar date");
  const data = object(input) ?? {};
  const issues: Issue[] = [];
  const issue = (field: string, code: Issue["code"]) => issues.push({ field, code });
  const kind = data.kind;
  const language = data.language;
  const currency = text(data.currency).toUpperCase();
  const destination = text(data.destination);
  const origin = text(data.origin);
  if (kind !== "flight" && kind !== "stay" && kind !== "trip") issue("kind", "invalid");
  if (language !== "en" && language !== "ar") issue("language", "invalid");
  if (!validCurrency(currency)) issue("currency", "invalid");
  if (!validPlace(destination)) issue("destination", destination ? "invalid" : "required");
  const needsFlight = kind === "flight" || kind === "trip";
  const needsStay = kind === "stay" || kind === "trip";
  if (needsFlight && !validPlace(origin)) issue("origin", origin ? "invalid" : "required");
  if (needsFlight && origin && destination && origin.toLowerCase() === destination.toLowerCase()) issue("destination", "mismatch");

  function dateField(value: unknown, name: string): string {
    const result = text(value);
    if (!result) issue(name, "required");
    else if (!validDate(result)) issue(name, "invalid");
    else if (result < today) issue(name, "past");
    return result;
  }

  function travelers(part: Obj, prefix: string) {
    const adults = part.adults, children = part.children, infants = part.infants;
    if (!whole(adults, 1, 9)) issue(prefix + ".adults", "invalid");
    if (!whole(children, 0, 8)) issue(prefix + ".children", "invalid");
    if (!whole(infants, 0, 9)) issue(prefix + ".infants", "invalid");
    if (whole(adults, 1, 9) && whole(children, 0, 8) && whole(infants, 0, 9)) {
      if (infants > adults) issue(prefix + ".infants", "mismatch");
      if (adults + children + infants > 9) issue(prefix + ".travelers", "invalid");
    }
    return { adults: numericValue(adults), children: numericValue(children), infants: numericValue(infants) };
  }

  let flight: TripRequest["flight"];
  if (needsFlight) {
    const part = object(data.flight) ?? {};
    const direction = part.direction;
    if (direction !== "one-way" && direction !== "round-trip") issue("flight.direction", "invalid");
    if (kind === "trip" && direction !== "round-trip") issue("flight.direction", "mismatch");
    const departureDate = dateField(part.departureDate, "flight.departureDate");
    const returnDate = direction === "round-trip" ? dateField(part.returnDate, "flight.returnDate") : undefined;
    if (direction === "one-way" && text(part.returnDate)) issue("flight.returnDate", "mismatch");
    if (returnDate && validDate(departureDate) && validDate(returnDate) && returnDate < departureDate) issue("flight.returnDate", "order");
    flight = { direction: direction as FlightDirection, departureDate, ...(returnDate ? { returnDate } : {}), ...travelers(part, "flight") };
  } else if (data.flight !== undefined) issue("flight", "mismatch");

  let stay: TripRequest["stay"];
  if (needsStay) {
    const part = object(data.stay) ?? {};
    const checkIn = dateField(part.checkIn, "stay.checkIn");
    const checkOut = dateField(part.checkOut, "stay.checkOut");
    if (validDate(checkIn) && validDate(checkOut) && checkOut <= checkIn) issue("stay.checkOut", "order");
    if (!whole(part.rooms, 1, 9)) issue("stay.rooms", "invalid");
    stay = { checkIn, checkOut, rooms: numericValue(part.rooms), ...travelers(part, "stay") };
    if (whole(part.rooms, 1, 9) && whole(part.adults, 1, 9) && part.rooms > part.adults) issue("stay.rooms", "mismatch");
  } else if (data.stay !== undefined) issue("stay", "mismatch");

  if (kind === "trip" && flight && stay) {
    if (validDate(flight.departureDate) && validDate(stay.checkIn) && stay.checkIn < flight.departureDate) issue("stay.checkIn", "mismatch");
    if (flight.returnDate && validDate(flight.returnDate) && validDate(stay.checkOut) && stay.checkOut > flight.returnDate) issue("stay.checkOut", "mismatch");
    for (const group of ["adults", "children", "infants"] as const) {
      if (flight[group] !== stay[group]) issue("stay." + group, "mismatch");
    }
  }

  const budgetMinor = data.budgetMinor;
  if (budgetMinor !== undefined && !whole(budgetMinor, 1, Number.MAX_SAFE_INTEGER)) issue("budgetMinor", "invalid");
  if (issues.length) return { ok: false, issues };

  return { ok: true, value: {
    kind: kind as TravelKind, language: language as Language, currency, destination,
    ...(needsFlight ? { origin, flight } : {}), ...(needsStay ? { stay } : {}),
    ...(typeof budgetMinor === "number" ? { budgetMinor } : {}),
  } };
}

export type SupplierPolicy = {
  id: string;
  status: "pending" | "approved" | "disabled";
  services: readonly DiscoveryService[];
  approvedHosts: readonly string[];
};

export type Handoff = { supplierId: string; service: DiscoveryService; url: string };

/** Call on the server with an approved, authoritative policy (never client-provided). */
export function authorizeHandoff(policy: SupplierPolicy, service: DiscoveryService, candidateUrl: string): Handoff | null {
  if (policy.status !== "approved" || !policy.services.includes(service) || !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(policy.id)) return null;
  try {
    const url = new URL(candidateUrl);
    const hosts = policy.approvedHosts.map(host => host.trim().toLowerCase());
    if (url.protocol !== "https:" || url.username || url.password || url.port || !hosts.includes(url.hostname.toLowerCase())) return null;
    return { supplierId: policy.id, service, url: url.href };
  } catch {
    return null;
  }
}

export type ClickoutEvent = {
  event: "supplier_clickout";
  supplierId: string;
  service: DiscoveryService;
  at: string;
};

/** The caller supplies a real opt-in state. No URL, user identity or trip details are collected. */
export function makeClickoutEvent(handoff: Handoff, consent: boolean, now: Date): ClickoutEvent | null {
  if (consent !== true || !Number.isFinite(now.valueOf())) return null;
  return { event: "supplier_clickout", supplierId: handoff.supplierId, service: handoff.service, at: now.toISOString() };
}
