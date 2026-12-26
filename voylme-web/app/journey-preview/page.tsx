import type { Metadata } from "next";
import DiscoveryWorkbench from "../discovery-preview/DiscoveryWorkbench";

export const metadata: Metadata = {
  title: "Journey design preview",
  description: "VOYLME dark-only journey concept for owner review.",
  robots: { index: false, follow: false },
};

export default function JourneyPreviewPage() {
  return <DiscoveryWorkbench variant="journey" />;
}
