import {SectionChildRoute, sectionChildMetadata, type SectionChildProps} from "@/lib/content/section-routes";

export async function generateMetadata({params}: SectionChildProps) {
  return sectionChildMetadata("rooms", params);
}

export default function Page({params}: SectionChildProps) {
  return <SectionChildRoute section="rooms" params={params} />;
}
