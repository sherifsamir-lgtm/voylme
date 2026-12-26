import test from "node:test";
import assert from "node:assert/strict";
import { validateTripRequest, authorizeHandoff, makeClickoutEvent } from "../lib/voylme/discovery/trip-request.ts";

const today = "2026-12-26";
const valid = () => ({
  kind: "trip", language: "ar", currency: "aed", origin: "Dubai", destination: "Istanbul",
  flight: { direction: "round-trip", departureDate: "2027-01-10", returnDate: "2027-01-16", adults: 2, children: 1, infants: 0 },
  stay: { checkIn: "2027-01-10", checkOut: "2027-01-16", rooms: 1, adults: 2, children: 1, infants: 0 },
  budgetMinor: 500000
});
const normalize = x => validateTripRequest(x, today);
const rejected = (x, field) => {
  const result = normalize(x);
  assert.equal(result.ok, false);
  assert.ok(result.issues.some(i => i.field === field), JSON.stringify(result.issues));
};
test("valid shared flight and stay preserves intent and normalizes currency", () => {
  const r = normalize(valid()); assert.equal(r.ok, true); assert.equal(r.value.currency, "AED");
  assert.equal(r.value.budgetMinor, 500000); assert.equal(r.value.language, "ar"); assert.equal(r.value.destination, "Istanbul");
});
test("no synthetic pricing or availability defaults", () => {
  const x = valid(); delete x.budgetMinor;
  const r = normalize(x); assert.equal(r.ok, true);
  assert.equal("budgetMinor" in r.value, false); assert.equal("price" in r.value, false); assert.equal("available" in r.value, false);
});
test("reject invalid calendar date", () => { const x=valid(); x.flight.departureDate="2027-02-30"; rejected(x,"flight.departureDate"); });
test("reject past trip date", () => { const x=valid(); x.flight.departureDate="2026-12-25"; rejected(x,"flight.departureDate"); });
test("allow same-day flight return for flight-only", () => {
  const x=valid(); x.kind="flight"; delete x.stay; x.flight.returnDate=x.flight.departureDate;
  assert.equal(normalize(x).ok,true);
});
test("reject return preceding departure", () => { const x=valid(); x.flight.returnDate="2027-01-09"; rejected(x,"flight.returnDate"); });
test("reject zero-night stay", () => { const x=valid(); x.stay.checkOut=x.stay.checkIn; rejected(x,"stay.checkOut"); });
test("reject stay outside flight window", () => { const x=valid(); x.stay.checkOut="2027-01-17"; rejected(x,"stay.checkOut"); });
test("reject inconsistent traveler count", () => { const x=valid(); x.stay.adults=3; rejected(x,"stay.adults"); });
test("reject passengers without adult and invalid infants", () => { const x=valid(); x.flight.adults=0; rejected(x,"flight.adults"); x.flight.adults=1; x.flight.infants=2; rejected(x,"flight.infants"); });
test("reject same origin and destination", () => { const x=valid(); x.destination=" dubai "; rejected(x,"destination"); });
test("reject unknown currency, negative budget and unsupported language", () => { const x=valid(); x.currency="ZZZ"; x.budgetMinor=-1; x.language="xx"; rejected(x,"currency"); rejected(x,"budgetMinor"); rejected(x,"language"); });
test("stay-only request does not require flight or origin", () => { const x=valid(); x.kind="stay"; delete x.flight; delete x.origin; assert.equal(normalize(x).ok,true); });
test("one-way cannot silently retain return date", () => { const x=valid(); x.kind="flight"; delete x.stay; x.flight.direction="one-way"; rejected(x,"flight.returnDate"); delete x.flight.returnDate; assert.equal(normalize(x).ok,true); });
test("empty or unknown payload never defaults to fabricated route", () => { assert.equal(normalize({}).ok,false); assert.equal(normalize(null).ok,false); });
test("non-JSON numeric input is rejected without unexpected coercion", () => { const x=valid(); x.flight.adults=Symbol("invalid"); rejected(x,"flight.adults"); });
const policy={ id:"supplier-test", status:"approved", services:["flight"], approvedHosts:["partner.example"] };
test("unapproved suppliers cannot generate referral handoffs", () => { assert.equal(authorizeHandoff({...policy,status:"pending"},"flight","https://partner.example/"),null); });
test("approved supplier may only link to approved service and exact HTTPS host", () => {
  assert.ok(authorizeHandoff(policy,"flight","https://partner.example/search"));
  for(const url of ["http://partner.example/","https://fake.partner.example/","https://partner.example.attacker.example/","https://user@partner.example/","https://partner.example:8443/","javascript:alert(1)"]) assert.equal(authorizeHandoff(policy,"flight",url),null,url);
  assert.equal(authorizeHandoff(policy,"stay","https://partner.example/"),null);
});
test("clickout telemetry requires consent and excludes URL and trip data", () => {
  const handoff=authorizeHandoff(policy,"flight","https://partner.example/search?test=42"); const now=new Date("2026-12-26T10:00:00Z");
  assert.equal(makeClickoutEvent(handoff,false,now),null);
  assert.deepEqual(makeClickoutEvent(handoff,true,now),{event:"supplier_clickout",supplierId:"supplier-test",service:"flight",at:"2026-12-26T10:00:00.000Z"});
});
