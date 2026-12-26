import type { TripRequest } from "./trip-request";

export type TimelineEvent = { id: "departure" | "check-in" | "check-out" | "return"; date: string; title: string; detail: string };

/** Uses only dates and destinations from the validated plan; no booking or real-time status. */
export function buildTimeline(trip: TripRequest): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  if (trip.flight) {
    events.push({id:"departure",date:trip.flight.departureDate,title:"Outbound travel",detail:(trip.origin || "Origin") + " → " + trip.destination});
  }
  if (trip.stay) {
    events.push({id:"check-in",date:trip.stay.checkIn,title:"Accommodation check-in",detail:trip.destination});
    events.push({id:"check-out",date:trip.stay.checkOut,title:"Accommodation check-out",detail:trip.destination});
  }
  if (trip.flight?.returnDate) {
    events.push({id:"return",date:trip.flight.returnDate,title:"Return travel",detail:trip.destination + " → " + (trip.origin || "Origin")});
  }
  return events.sort((a,b)=>a.date.localeCompare(b.date));
}

export const budgetCategories = ["Flights", "Stays", "Mobility", "Marine", "Activities", "Travel services"] as const;
export type BudgetCategory = typeof budgetCategories[number];

export function fractionDigits(currency: string): number {
  return new Intl.NumberFormat("en", {style:"currency",currency}).resolvedOptions().maximumFractionDigits ?? 2;
}

/** Parse typed amounts as integers in the selected currency; never float arithmetic or implicit FX. */
export function budgetMinor(input: string, digits: number): number | null {
  const value = input.trim();
  if (!value) return 0;
  if (!Number.isInteger(digits) || digits < 0 || digits > 3 || !/^\d{1,10}(?:\.\d+)?$/.test(value)) return null;
  const [whole, fraction=""] = value.split(".");
  if (fraction.length > digits) return null;
  const integer = Number(whole) * 10 ** digits + Number(fraction.padEnd(digits, "0") || "0");
  return Number.isSafeInteger(integer) ? integer : null;
}

export function calculateBudget(inputs: Record<BudgetCategory,string>, currency: string, ceilingMinor?: number) {
  const digits = fractionDigits(currency);
  const entries = budgetCategories.map(category=>({category,value:budgetMinor(inputs[category] ?? "", digits)}));
  if(entries.some(e=>e.value===null)) return {ok:false as const, invalid:entries.filter(e=>e.value===null).map(e=>e.category)};
  const total = entries.reduce((sum,e)=>sum+(e.value ?? 0),0);
  if (!Number.isSafeInteger(total)) return {ok:false as const,invalid:[...budgetCategories]};
  return {ok:true as const,totalMinor:total,remainingMinor:typeof ceilingMinor==="number"?ceilingMinor-total:null,entries};
}
