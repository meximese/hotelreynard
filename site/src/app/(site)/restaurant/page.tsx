import {SectionLandingRoute, sectionLandingMetadata} from "@/lib/content/section-routes";

export async function generateMetadata() {
  return sectionLandingMetadata("restaurant");
}

export default function Page() {
  return <SectionLandingRoute section="restaurant" />;
}
