"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

export default defineConfig({
  name: "elmadrag",
  title: "لوحة تحكم المدرج",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    templates: (prev) => [
      ...prev,
      {
        // لما تعمل مقال جديد من جوه قسم في القائمة الجانبية، التصنيف بيتملى لوحده.
        id: "post-in-section",
        title: "مقال في قسم",
        schemaType: "post",
        parameters: [
          { name: "section", type: "string" },
          { name: "footballType", type: "string" },
          { name: "league", type: "string" },
          { name: "team", type: "string" },
        ],
        value: (params: { section?: string; footballType?: string; league?: string; team?: string }) =>
          Object.fromEntries(Object.entries(params).filter(([, value]) => Boolean(value))),
      },
    ],
  },
  plugins: [structureTool({ structure }), visionTool({ defaultApiVersion: apiVersion })],
});
