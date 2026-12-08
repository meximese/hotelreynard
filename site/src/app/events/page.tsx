import {SectionLandingRoute, sectionLandingMetadata} from "@/lib/content/section-routes";

export async function generateMetadata() {
  return sectionLandingMetadata("events");
}

export default function Page() {
  return <SectionLandingRoute section="events" />;
}
