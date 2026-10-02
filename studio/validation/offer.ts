import type { ValidationContext } from "sanity";

import type {
  Cargo,
  Concurso,
  DisponibilidadeOferta,
  Material,
  Oferta,
} from "../../shared/catalog/types";
import { validateCatalog } from "../../shared/catalog/validate";

interface SanityReference {
  _type?: "reference";
  _ref?: string;
}

interface SanitySlug {
  _type?: "slug";
  current?: string;
}

export interface SanityOfferDocument {
  _id?: string;
  _type: "oferta";
  tipo?: "individual" | "pacote";
  titulo?: string;
  slug?: SanitySlug;
  resumo?: string;
  descricao?: string;
  precoCentavos?: number;
  precoAnteriorCentavos?: number;
  urlHotmart?: string;
  disponibilidade?: DisponibilidadeOferta;
  concurso?: SanityReference;
  cargos?: SanityReference[];
  material?: SanityReference;
  materiais?: SanityReference[];
}

export interface StudioCatalog {
  concursos: Concurso[];
  cargos: Cargo[];
  materiais: Material[];
}

export type OfferValidationIntent = "draft" | "publish";

function referenceId(reference: SanityReference | undefined): string {
  return reference?._ref ?? "";
}

function requiredPublicationErrors(document: SanityOfferDocument): string[] {
  const errors: string[] = [];

  if (document.tipo !== "individual" && document.tipo !== "pacote") {
    errors.push("ofertas[0].tipo: campo obrigatório para publicação");
  }

  if (
    document.disponibilidade !== "publicada" &&
    document.disponibilidade !== "arquivada"
  ) {
    errors.push(
      "ofertas[0].disponibilidade: campo obrigatório para publicação",
    );
  }

  if (!document.cargos?.length) {
    errors.push(
      "ofertas[0].cargoIds: informe pelo menos um cargo para publicação",
    );
  }

  return errors;
}

function toOffer(document: SanityOfferDocument): Oferta | undefined {
  const concursoId = referenceId(document.concurso);
  const cargoIds = (document.cargos ?? []).map(referenceId);
  const slug = document.slug?.current ?? "";
  const common = {
    id: document._id ?? "oferta-em-edicao",
    titulo: document.titulo ?? "",
    slug,
    resumo: document.resumo ?? "",
    descricao: document.descricao ?? "",
    precoCentavos: document.precoCentavos ?? 0,
    precoAnteriorCentavos: document.precoAnteriorCentavos ?? undefined,
    urlHotmart: document.urlHotmart ?? "",
    disponibilidade: document.disponibilidade ?? ("publicada" as const),
    concursoId,
    cargoIds,
  };

  if (document.tipo === "individual") {
    const materialId = referenceId(document.material);

    return {
      ...common,
      tipo: "individual",
      materialId,
      metadadosPublicacao: {
        primeiraPublicacaoEm: "",
        slugInicial: slug,
        materialIdInicial: materialId,
      },
    };
  }

  if (document.tipo === "pacote") {
    const materialIds = (document.materiais ?? []).map(referenceId);

    return {
      ...common,
      tipo: "pacote",
      materialIds,
      metadadosPublicacao: {
        primeiraPublicacaoEm: "",
        slugInicial: slug,
        materialIdsIniciais: materialIds,
      },
    };
  }

  return undefined;
}

export function validateStudioOffer(
  document: SanityOfferDocument,
  catalog: StudioCatalog,
  intent: OfferValidationIntent,
): string[] {
  if (intent === "draft") {
    return [];
  }

  const errors = requiredPublicationErrors(document);
  const offer = toOffer(document);

  if (!offer) {
    return errors;
  }

  return [
    ...errors,
    ...validateCatalog({
      ...catalog,
      ofertas: [offer],
    }),
  ];
}

const catalogQuery = `{
  "concursos": *[_type == "concurso"]{
    "id": _id,
    nome,
    "slug": slug.current
  },
  "cargos": *[_type == "cargo"]{
    "id": _id,
    nome,
    "identificador": identificador.current,
    "concursoId": concurso._ref
  },
  "materiais": *[_type == "material" && _id in $materialIds]{
    "id": _id,
    titulo,
    descricao,
    conteudoIncluido,
    defined(amostraPublica.asset) => {
      "amostraPublica": {
        "nomeArquivo": amostraPublica.asset->originalFilename,
        "url": amostraPublica.asset->url
      }
    },
    "concursoId": concurso._ref,
    "cargoIds": cargos[]._ref
  }
}`;

export async function validateOfferForPublication(
  document: SanityOfferDocument,
  context: Pick<ValidationContext, "getClient">,
): Promise<string[]> {
  const materialIds =
    document.tipo === "individual"
      ? [referenceId(document.material)]
      : (document.materiais ?? []).map(referenceId);
  const client = context
    .getClient({ apiVersion: "2026-03-25" })
    .withConfig({ perspective: "drafts" });
  const catalog = await client.fetch<StudioCatalog>(catalogQuery, {
    materialIds: materialIds.filter(Boolean),
  });

  return validateStudioOffer(document, catalog, "publish");
}
