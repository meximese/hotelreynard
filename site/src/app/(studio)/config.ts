"use client";

import { studioPath } from "@/lib/sanity/env";
import { createStudioConfig } from "../../../../studio/src/config";

export default createStudioConfig({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  basePath: studioPath,
});
