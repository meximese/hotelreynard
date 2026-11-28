import {SectionChildRoute, sectionChildMetadata, type SectionChildProps} from "@/lib/content/section-routes";

export async function generateMetadata({params}: SectionChildProps) {
  return sectionChildMetadata("events", params);
}

export default function Page({params}: SectionChildProps) {
  return <SectionChildRoute section="events" params={params} />;
}
