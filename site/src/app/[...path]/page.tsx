import { notFound } from "next/navigation";
import { redirectForPath } from "@/lib/seo/redirects";

export default async function UnmatchedPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  await redirectForPath(`/${(await params).path.join("/")}`);
  notFound();
}
