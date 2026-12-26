"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, Wallet, ArrowUpRight, Plane, BedDouble, Car, Ship, Compass, Briefcase } from "lucide-react";
import type { TripRequest, TravelKind } from "@/lib/voylme/discovery/trip-request";
import { buildTimeline, budgetCategories, calculateBudget, fractionDigits, type BudgetCategory } from "@/lib/voylme/discovery/journey-plan";
import styles from "../journey.module.css";

const empty = () => Object.fromEntries(budgetCategories.map(category=>[category,""])) as Record<BudgetCategory,string>;
function displayDate(date:string) {
  return new Intl.DateTimeFormat("en-GB",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
}

const services = [
  {name:"Flights", icon:Plane, kind:"flight" as const},
  {name:"Stays", icon:BedDouble, kind:"stay" as const},
  {name:"Mobility", icon:Car},
  {name:"Marine", icon:Ship},
  {name:"Activities", icon:Compass},
  {name:"Travel services", icon:Briefcase},
];
export default function JourneyPlanTools({trip,onSelectService}:{trip:TripRequest|null; onSelectService:(kind:TravelKind)=>void}) {
  const [amounts,setAmounts]=useState(empty);
  const events=trip?buildTimeline(trip):[];
  const currency=trip?.currency ?? "AED";
  const calculation=calculateBudget(amounts,currency,trip?.budgetMinor);
  const money=(n:number)=>new Intl.NumberFormat("en-GB",{style:"currency",currency,currencyDisplay:"code"}).format(n/10**fractionDigits(currency));
  return (
    <div className={styles.planTools} id="journey-tools">
      <section className={styles.planCard+" "+styles.directoryCard} aria-labelledby="directory-title">
        <div className={styles.toolHeading}><div><h2 id="directory-title">Explore travel services</h2><p>Build a flight or stay brief; other services are planned.</p></div></div>
        <div className={styles.directoryGrid}>{services.map(({name,icon:Icon,kind})=>
          <div className={styles.directoryItem} key={name}><Icon size={23} aria-hidden="true"/><div><h3>{name}</h3><p>{kind?"Planning available · no live offers":"Not connected"}</p></div>{kind&&<button type="button" onClick={()=>onSelectService(kind)} aria-label={kind==="flight"?"Plan a flight":"Plan a stay"}>Plan <ArrowUpRight size={15}/></button>}</div>
        )}</div>
      </section>
      <section className={styles.planCard} aria-labelledby="timeline-title">
        <div className={styles.toolHeading}><span className={styles.toolIcon}><CalendarDays size={22}/></span><div><h2 id="timeline-title">Your timeline</h2><p>Planned dates · not confirmed reservations</p></div></div>
        {events.length ? <ol className={styles.timeline}>{events.map(event=><li key={event.id}><span aria-hidden="true"/><div><time dateTime={event.date}>{displayDate(event.date)}</time><h3>{event.title}</h3><p>{event.detail}</p></div><small>Planned</small></li>)}</ol>
          : <p className={styles.toolEmpty}>Confirm your trip brief to see the departure, stay and return dates in one place.</p>}
      </section>
      <section className={styles.planCard} aria-labelledby="budget-title">
        <div className={styles.toolHeading}><span className={styles.toolIcon}><Wallet size={22}/></span><div><h2 id="budget-title">Budget planner</h2><p>Your own estimates · not live offers</p></div></div>
        {!trip?<p className={styles.toolEmpty}>Confirm your brief to allocate your budget in its selected currency.</p>:<>
          <div className={styles.allocationRows}>{budgetCategories.map((category,i)=>{
            const invalid=!calculation.ok&&calculation.invalid.includes(category);
            return <div key={category}><label htmlFor={"estimate-"+i}>{category}</label><span>{currency}</span><input id={"estimate-"+i} aria-invalid={invalid} inputMode="decimal" maxLength={14} value={amounts[category]} placeholder="0" onChange={e=>setAmounts(old=>({...old,[category]:e.target.value}))}/></div>;
          })}</div>
          {!calculation.ok?<p className={styles.budgetError} role="alert">Enter valid non-negative amounts in {currency}.</p>:<div className={styles.allocationTotals} aria-live="polite"><div><span>Estimated total</span><strong>{money(calculation.totalMinor)}</strong></div>{typeof trip.budgetMinor==="number"&&<div><span>Budget ceiling</span><strong>{money(trip.budgetMinor)}</strong></div>}{calculation.remainingMinor!==null&&<div className={calculation.remainingMinor<0?styles.overBudget:styles.withinBudget}><span>{calculation.remainingMinor<0?"Over budget":"Remaining budget"}</span><strong>{money(Math.abs(calculation.remainingMinor))}</strong></div>}</div>}
          <button type="button" className={styles.resetEstimates} onClick={()=>setAmounts(empty())}>Clear estimates</button>
        </>}
      </section>
      <section className={styles.planCard} aria-labelledby="safe-handoff-title">
        <div className={styles.toolHeading}><div><h2 id="safe-handoff-title">Travel documents & provider handoff</h2><p>Preview only · no supplier connected</p></div></div>
        <div className={styles.previewLinks}><Link href="/flights/payment">Review safe handoff <ArrowUpRight size={17}/></Link><Link href="/flights/confirmation">View ticket specimen <ArrowUpRight size={17}/></Link></div>
      </section>
    </div>
  );
}
