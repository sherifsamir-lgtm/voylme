import type { Metadata } from "next";
import DiscoveryWorkbench from "./DiscoveryWorkbench";

export const metadata: Metadata = {
  title: "Trip workspace preview",
  description: "Private evaluation of the VOYLME trip discovery workspace.",
  robots: { index: false, follow: false },
};

export default function DiscoveryPreviewPage() {
  return <DiscoveryWorkbench />;
}
