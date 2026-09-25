import { defineCliConfig } from "sanity/cli";

const environment = (
  globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }
).process?.env;
const projectId = environment?.SANITY_STUDIO_PROJECT_ID;
const dataset = environment?.SANITY_STUDIO_DATASET;

if (!projectId || !dataset) {
  throw new Error(
    "Defina SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET para usar o Sanity CLI.",
  );
}

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
});
