import { notFound } from "next/navigation";
import { NextStudio } from "next-sanity/studio";
import { studioEmbedded } from "@/lib/sanity/env";
import config from "../../config";

export { metadata, viewport } from "next-sanity/studio";
export const dynamic = "force-static";

export default function StudioPage() {
  if (!studioEmbedded) notFound();

  return <NextStudio config={config} />;
}
