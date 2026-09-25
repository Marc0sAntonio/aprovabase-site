import type { Catalogo } from "../../../shared/catalog/validate";
import { developmentCatalogFixture } from "./development-fixture";
import { loadPublishedCatalog } from "./load";

export function isCatalogFixtureEnabled(): boolean {
  return import.meta.env.PUBLIC_APROVABASE_CATALOG_FIXTURE === "1";
}

export async function loadCatalogForBuild(): Promise<Catalogo> {
  if (isCatalogFixtureEnabled()) {
    return loadPublishedCatalog({ fixture: developmentCatalogFixture });
  }

  return loadPublishedCatalog();
}
