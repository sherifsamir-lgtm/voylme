import { redirect } from "next/navigation";
import type { ReactNode } from "react";

/** Preserve legacy source for reference, but never expose the prototype route. */
export default function DisabledLegacyFlightLayout(_props: {children: ReactNode}) {
  redirect("/journey-preview#trip-brief");
}
