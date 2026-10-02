import type {
  Cargo,
  Concurso,
  Material,
  Oferta,
} from "../../../shared/catalog/types";
import type { Catalogo } from "../../../shared/catalog/validate";

export interface ProjectedOffer {
  offer: Oferta;
  materials: Material[];
}

export interface ProjectedContest {
  contest: Concurso;
  roles: Cargo[];
  offeredRoles: Cargo[];
  offers: ProjectedOffer[];
}

export interface CatalogProjection {
  contests: ProjectedContest[];
  offerPages: ProjectedOffer[];
}

function resolveOfferMaterials(
  offer: Oferta,
  materialsById: Map<string, Material>,
): Material[] {
  const materialIds =
    offer.tipo === "individual" ? [offer.materialId] : offer.materialIds;

  return materialIds.map((materialId) => {
    const material = materialsById.get(materialId);
    if (!material) {
      throw new Error(
        `Oferta ${offer.id} referencia material inexistente: ${materialId}`,
      );
    }
    return material;
  });
}

function compareOffersByPrice(
  left: ProjectedOffer,
  right: ProjectedOffer,
): number {
  const priceDifference = right.offer.precoCentavos - left.offer.precoCentavos;

  return (
    priceDifference ||
    left.offer.titulo.localeCompare(right.offer.titulo, "pt-BR")
  );
}

export function projectCatalog(catalog: Catalogo): CatalogProjection {
  const materialsById = new Map(
    catalog.materiais.map((material) => [material.id, material]),
  );
  const offerPages = catalog.ofertas.map((offer) => ({
    offer,
    materials: resolveOfferMaterials(offer, materialsById),
  }));

  const contests = catalog.concursos.flatMap((contest) => {
    const offers = offerPages
      .filter(
        ({ offer }) =>
          offer.concursoId === contest.id &&
          offer.disponibilidade === "publicada",
      )
      .sort(compareOffersByPrice);
    if (offers.length === 0) return [];

    const offeredRoleIds = new Set(
      offers.flatMap(({ offer }) => offer.cargoIds),
    );
    const roles = catalog.cargos.filter(
      (role) => role.concursoId === contest.id,
    );
    const offeredRoles = roles.filter((role) => offeredRoleIds.has(role.id));

    return [{ contest, roles, offeredRoles, offers }];
  });

  return { contests, offerPages };
}

export function selectContestOffers(
  projection: CatalogProjection,
  contestSlug: string,
  roleIdentifier?: string,
): ProjectedOffer[] {
  const contest = projection.contests.find(
    ({ contest: item }) => item.slug === contestSlug,
  );
  if (!contest) return [];
  if (!roleIdentifier) return contest.offers;

  const role = contest.roles.find(
    ({ identificador }) => identificador === roleIdentifier,
  );
  if (!role) return [];

  return contest.offers.filter(({ offer }) => offer.cargoIds.includes(role.id));
}
