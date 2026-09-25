import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { publishOfferAction } from "./studio/actions/publish";
import { schemaTypes } from "./studio/schema/base";

const environment = (
  globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }
).process?.env;
const projectId = environment?.SANITY_STUDIO_PROJECT_ID;
const dataset = environment?.SANITY_STUDIO_DATASET;

if (!projectId || !dataset) {
  throw new Error(
    "Defina SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET para configurar o Studio.",
  );
}

export default defineConfig({
  name: "default",
  title: "AprovaBase",
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
  document: {
    actions: (previousActions, context) =>
      context.schemaType === "oferta"
        ? previousActions.map((action) =>
            action.action === "publish" ? publishOfferAction : action,
          )
        : previousActions,
  },
});
