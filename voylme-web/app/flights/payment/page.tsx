import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import styles from "../safe-preview/preview.module.css";

export const metadata: Metadata = {
  title: "Provider handoff preview | VOYLME",
  robots: { index: false, follow: false },
};

export default function PaymentPreview() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <Image src="/brand/voylme-logo-clean.png" alt="VOYLME" width={625} height={249} className={styles.brand} priority />
          <Link href="/journey-preview" className={styles.back}>Back to planning</Link>
        </header>
        <p className={styles.eyebrow}>Provider handoff</p>
        <h1 className={styles.title}>Your next step, safely.</h1>
        <p className={styles.sub}>This preview is for planning. No offer, supplier, payment or reservation has been verified.</p>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <span className={styles.icon} aria-hidden="true">✓</span>
            <div><h2>Payment is disabled</h2><p>VOYLME does not request card or passport details in this preview.</p></div>
          </div>
          <ol className={styles.steps}>
            <li><span>1</span><div><strong>Review your trip brief</strong><p>Confirm your preferences, dates and budget.</p></div></li>
            <li><span>2</span><div><strong>Choose a verified offer</strong><p>Live supply and accurate prices require an approved provider.</p></div></li>
            <li><span>3</span><div><strong>Continue to secure provider checkout</strong><p>Future handoff will make the provider and booking responsibilities clear before you leave VOYLME.</p></div></li>
          </ol>
          <div className={styles.disclosure} role="status">No money has been collected. No booking has been created.</div>
          <div className={styles.actions}>
            <Link href="/journey-preview#trip-brief" className={styles.action}>Review trip brief</Link>
            <Link href="/flights/confirmation" className={styles.secondary}>View ticket specimen</Link>
          </div>
        </section>
        <p className={styles.foot}>Direct VOYLME card and wallet checkout is planned, subject to merchant, supplier and legal approval.</p>
      </div>
    </main>
  );
}
