import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

import { resolveOfferDocumentActions } from "./studio/actions/availability";
import { schemaTypes } from "./studio/schema/base";

declare const process: {
  env: {
    SANITY_STUDIO_PROJECT_ID?: string;
    SANITY_STUDIO_DATASET?: string;
  };
};

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;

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
        ? resolveOfferDocumentActions(previousActions)
        : previousActions,
  },
});
