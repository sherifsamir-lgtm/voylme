"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import styles from "./preview.module.css";

const syntheticFields = [
  ["Passenger", "Sample traveller"], ["Flight", "Not assigned"], ["Travel date", "Not set"],
  ["Departure", "—"], ["Arrival", "—"], ["Cabin", "—"],
  ["Gate", "Not assigned"], ["Seat", "Not assigned"], ["Terminal", "Not assigned"],
] as const;

export default function TicketSpecimen() {
  const [message, setMessage] = useState("");
  async function copySpecimen() {
    try {
      await navigator.clipboard.writeText("VOYLME Interactive Digital E-Ticket — SAMPLE / NOT VALID FOR TRAVEL. No reservation or payment exists.");
      setMessage("Specimen label copied.");
    } catch { setMessage("Clipboard unavailable. This is a sample, not a reservation."); }
  }
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Image src="/brand/voylme-logo-clean.png" alt="VOYLME" width={625} height={249} className={styles.brand} priority />
          <Link href="/journey-preview" className={styles.back}>Back to journey</Link>
        </header>
        <p className={styles.eyebrow}>Travel documents</p>
        <h1 className={styles.title}>Interactive Digital E-Ticket</h1>
        <p className={styles.sub}>A design specimen for your future trip confirmation. Airline-issued boarding passes will remain separate.</p>
        <div className={styles.disclosure} role="status">SAMPLE / NOT VALID FOR TRAVEL — no booking or payment exists.</div>
        <article className={styles.ticket} aria-label="Ticket specimen — not valid for travel">
          <aside className={styles.stub}>
            <Image src="/brand/voylme-logo-clean.png" alt="VOYLME" width={625} height={249}/>
            <p>Interactive<br/>travel document</p>
            <span className={styles.warning}>SAMPLE</span>
          </aside>
          <section className={styles.body}>
            <div className={styles.bodyLabel}><span>Booking confirmation specimen</span><span className={styles.status}>NOT BOOKED</span></div>
            <div className={styles.route}><div><strong>DXB</strong><span>Dubai · Sample</span></div><i aria-hidden="true">→</i><div><strong>IST</strong><span>Istanbul · Sample</span></div></div>
            <div className={styles.fields}>{syntheticFields.map(([label,value])=><div key={label} className={styles.field}><small>{label}</small><strong>{value}</strong></div>)}</div>
          </section>
          <aside className={styles.right}>
            <div><small>Booking reference</small><strong>Not issued</strong></div>
            <div><small>E-ticket number</small><strong>Not issued</strong></div>
            <div className={styles.codePlaceholder}>Verified code<br/>unavailable</div>
            <span className={styles.warning}>SAMPLE · NOT VALID FOR TRAVEL</span>
          </aside>
        </article>
        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={()=>window.print()}>Print specimen / PDF</button>
          <button type="button" className={styles.secondary} onClick={copySpecimen}>Copy specimen label</button>
        </div>
        <p aria-live="polite" className={styles.foot}>{message || "A real ticket will require verified supplier confirmation. Check-in, live status, and official QR delivery are not available yet."}</p>
      </div>
    </main>
  );
}
