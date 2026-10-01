import { defineCliConfig } from "sanity/cli";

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
    "Defina SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET para usar o Sanity CLI.",
  );
}

export default defineCliConfig({
  api: {
    projectId,
    dataset,
  },
  deployment: {
    appId: "seeui1elyilf2bqkv244sgr2",
  },
});
