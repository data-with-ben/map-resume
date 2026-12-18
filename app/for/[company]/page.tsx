import type { Metadata } from "next";
import { Journey } from "@/components/Journey";

// Same map as the homepage, at a link per company (/for/classdojo), so each
// company's visits show up as their own page in Vercel Web Analytics.
export const metadata: Metadata = { robots: { index: false } };

export default function ForCompany() {
  return <Journey />;
}
