import test from "node:test";
import assert from "node:assert/strict";
import {extractTripCommand} from "../lib/voylme/discovery/command.ts";
test("explicit English combined trip",()=>{
 const p=extractTripCommand("Plan flights and hotel from Dubai to Istanbul, 2027-01-10 to 2027-01-16, 2 adults, 1 child, budget 5000 AED");
 assert.deepEqual(p,{kind:"trip",direction:"round-trip",origin:"Dubai",destination:"Istanbul",departureDate:"2027-01-10",returnDate:"2027-01-16",checkIn:"2027-01-10",checkOut:"2027-01-16",adults:2,children:1,budget:"5000",currency:"AED"});
});
test("explicit Arabic with Arabic digits",()=>{
 const p=extractTripCommand("طيران وفندق من دبي إلى إسطنبول، ٢٠٢٧-٠١-١٠ إلى ٢٠٢٧-٠١-١٦، شخصين، ميزانية ٥٠٠٠ درهم");
 assert.equal(p.kind,"trip"); assert.equal(p.origin,"دبي"); assert.equal(p.destination,"إسطنبول"); assert.equal(p.adults,2);assert.equal(p.budget,"5000");assert.equal(p.currency,"AED");assert.equal(p.checkOut,"2027-01-16");
});
test("invalid dates are not guessed",()=>{
 const p=extractTripCommand("Flights from Dubai to Paris, 2027-02-30 to 2027-03-02");
 assert.equal(p.departureDate,undefined); assert.equal(p.returnDate,undefined);
});
test("hotel-only command preserves separate dates and guest count",()=>{
 const p=extractTripCommand("Hotel in Muscat, 2027-01-10 to 2027-01-12, 2 adults, 1 room, budget AED 800");
 assert.equal(p.kind,"stay");assert.equal(p.destination,"Muscat");assert.equal(p.checkIn,"2027-01-10");assert.equal(p.checkOut,"2027-01-12");assert.equal(p.departureDate,undefined);assert.equal(p.rooms,1);assert.equal(p.currency,"AED");
});
test("unknown natural language returns no invented values",()=>assert.deepEqual(extractTripCommand("Surprise me somewhere warm."),{}));
test("does not infer budget from an unrelated price",()=>assert.equal(extractTripCommand("I saw a hotel for 600 AED").budget,undefined));
test("one-way does not fabricate return",()=>{const p=extractTripCommand("One-way flight from Dubai to Cairo, 2027-01-12, 1 adult");assert.equal(p.direction,"one-way");assert.equal(p.returnDate,undefined);assert.equal(p.departureDate,"2027-01-12");});
test("budget-only follow-up updates only the budget",()=>assert.deepEqual(extractTripCommand("budget 4500 AED"),{budget:"4500",currency:"AED"}));
