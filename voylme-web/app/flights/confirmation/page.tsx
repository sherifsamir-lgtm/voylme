import type { Metadata } from "next";
import TicketSpecimen from "../safe-preview/TicketSpecimen";

export const metadata: Metadata = {
  title: "Interactive ticket specimen | VOYLME",
  robots: { index: false, follow: false },
};

// Deliberately ignores URL parameters. No fabricated PNR, ticket number,
// passenger details, payment status, scannable code or airline-issued pass.
export default function ConfirmationPreview() {
  return <TicketSpecimen />;
}
