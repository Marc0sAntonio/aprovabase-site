import { createClient } from "@sanity/client";

import type {
  Cargo,
  Concurso,
  DisponibilidadeOferta,
  Material,
  Oferta,
} from "../../../shared/catalog/types";
import {
  validateCatalog,
  type Catalogo,
} from "../../../shared/catalog/validate";

export interface CatalogClientConfiguration {
  projectId: string;
  dataset: string;
  apiVersion: "2026-03-25";
  perspective: "published";
  useCdn: false;
}

interface CatalogClient {
  fetch<T>(query: string): Promise<T>;
}

export type CatalogClientFactory = (
  configuration: CatalogClientConfiguration,
) => CatalogClient;

interface LoadPublishedCatalogOptions {
  projectId?: string;
  dataset?: string;
  clientFactory?: CatalogClientFactory;
  fixture?: Catalogo;
}

const publishedCatalogQuery = `{
  "concursos": *[_type == "concurso" && !(_id in path("drafts.**"))]{
    _id,
    nome,
    slug
  },
  "cargos": *[_type == "cargo" && !(_id in path("drafts.**"))]{
    _id,
    nome,
    identificador,
    concurso
  },
  "materiais": *[_type == "material" && !(_id in path("drafts.**"))]{
    _id,
    titulo,
    descricao,
    conteudoIncluido,
    defined(amostraPublica.asset) => {
      "amostraPublica": {
        "nomeArquivo": amostraPublica.asset->originalFilename,
        "url": amostraPublica.asset->url
      }
    },
    concurso,
    cargos
  },
  "ofertas": *[_type == "oferta" && !(_id in path("drafts.**"))]{
    _id,
    tipo,
    titulo,
    slug,
    resumo,
    descricao,
    precoCentavos,
    precoAnteriorCentavos,
    urlHotmart,
    disponibilidade,
    concurso,
    cargos,
    material,
    materiais,
    metadadosPublicacao
  }
}`;

function invalidResponse(path: string): never {
  throw new Error(`Resposta inválida do catálogo publicado: ${path}`);
}

function record(value: unknown, path: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return invalidResponse(path);
  }

  return value as Record<string, unknown>;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) return invalidResponse(path);
  return value;
}

function string(value: unknown, path: string): string {
  if (typeof value !== "string") return invalidResponse(path);
  return value;
}

function number(value: unknown, path: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return invalidResponse(path);
  }
  return value;
}

function current(value: unknown, path: string): string {
  const object = record(value, path);
  return string(object.current, `${path}.current`);
}

function reference(value: unknown, path: string): string {
  const object = record(value, path);
  return string(object._ref, `${path}._ref`);
}

function references(value: unknown, path: string): string[] {
  return array(value, path).map((item, index) =>
    reference(item, `${path}[${index}]`),
  );
}

function strings(value: unknown, path: string): string[] {
  return array(value, path).map((item, index) =>
    string(item, `${path}[${index}]`),
  );
}

function normalizeContest(value: unknown, index: number): Concurso {
  const path = `concursos[${index}]`;
  const document = record(value, path);

  return {
    id: string(document._id, `${path}._id`),
    nome: string(document.nome, `${path}.nome`),
    slug: current(document.slug, `${path}.slug`),
  };
}

function normalizeRole(value: unknown, index: number): Cargo {
  const path = `cargos[${index}]`;
  const document = record(value, path);

  return {
    id: string(document._id, `${path}._id`),
    nome: string(document.nome, `${path}.nome`),
    identificador: current(document.identificador, `${path}.identificador`),
    concursoId: reference(document.concurso, `${path}.concurso`),
  };
}

function normalizeMaterial(value: unknown, index: number): Material {
  const path = `materiais[${index}]`;
  const document = record(value, path);
  const sample =
    document.amostraPublica === undefined || document.amostraPublica === null
      ? undefined
      : record(document.amostraPublica, `${path}.amostraPublica`);

  return {
    id: string(document._id, `${path}._id`),
    titulo: string(document.titulo, `${path}.titulo`),
    descricao: string(document.descricao, `${path}.descricao`),
    conteudoIncluido: strings(
      document.conteudoIncluido,
      `${path}.conteudoIncluido`,
    ),
    ...(sample
      ? {
          amostraPublica: {
            nomeArquivo: string(
              sample.nomeArquivo,
              `${path}.amostraPublica.nomeArquivo`,
            ),
            url: string(sample.url, `${path}.amostraPublica.url`),
          },
        }
      : {}),
    concursoId: reference(document.concurso, `${path}.concurso`),
    cargoIds: references(document.cargos, `${path}.cargos`),
  };
}

function normalizeOffer(value: unknown, index: number): Oferta {
  const path = `ofertas[${index}]`;
  const document = record(value, path);
  const tipo = string(document.tipo, `${path}.tipo`);
  const disponibilidade = string(
    document.disponibilidade,
    `${path}.disponibilidade`,
  );

  if (disponibilidade !== "publicada" && disponibilidade !== "arquivada") {
    return invalidResponse(`${path}.disponibilidade`);
  }
  const disponibilidadeNormalizada: DisponibilidadeOferta = disponibilidade;

  const metadata = record(
    document.metadadosPublicacao,
    `${path}.metadadosPublicacao`,
  );
  const common = {
    id: string(document._id, `${path}._id`),
    titulo: string(document.titulo, `${path}.titulo`),
    slug: current(document.slug, `${path}.slug`),
    resumo: string(document.resumo, `${path}.resumo`),
    descricao: string(document.descricao, `${path}.descricao`),
    precoCentavos: number(document.precoCentavos, `${path}.precoCentavos`),
    ...(document.precoAnteriorCentavos == null
      ? {}
      : {
          precoAnteriorCentavos: number(
            document.precoAnteriorCentavos,
            `${path}.precoAnteriorCentavos`,
          ),
        }),
    urlHotmart: string(document.urlHotmart, `${path}.urlHotmart`),
    disponibilidade: disponibilidadeNormalizada,
    concursoId: reference(document.concurso, `${path}.concurso`),
    cargoIds: references(document.cargos, `${path}.cargos`),
  };
  const publication = {
    primeiraPublicacaoEm: string(
      metadata.primeiraPublicacaoEm,
      `${path}.metadadosPublicacao.primeiraPublicacaoEm`,
    ),
    slugInicial: string(
      metadata.slugInicial,
      `${path}.metadadosPublicacao.slugInicial`,
    ),
  };

  if (tipo === "individual") {
    return {
      ...common,
      tipo,
      materialId: reference(document.material, `${path}.material`),
      metadadosPublicacao: {
        ...publication,
        materialIdInicial: string(
          metadata.materialIdInicial,
          `${path}.metadadosPublicacao.materialIdInicial`,
        ),
      },
    };
  }

  if (tipo === "pacote") {
    return {
      ...common,
      tipo,
      materialIds: references(document.materiais, `${path}.materiais`),
      metadadosPublicacao: {
        ...publication,
        materialIdsIniciais: strings(
          metadata.materialIdsIniciais,
          `${path}.metadadosPublicacao.materialIdsIniciais`,
        ),
      },
    };
  }

  return invalidResponse(`${path}.tipo`);
}

function normalizeCatalog(value: unknown): Catalogo {
  const response = record(value, "raiz");

  return {
    concursos: array(response.concursos, "concursos").map(normalizeContest),
    cargos: array(response.cargos, "cargos").map(normalizeRole),
    materiais: array(response.materiais, "materiais").map(normalizeMaterial),
    ofertas: array(response.ofertas, "ofertas").map(normalizeOffer),
  };
}

function validatePublishedCatalog(catalog: Catalogo): Catalogo {
  const errors = validateCatalog(catalog);
  if (errors.length > 0) {
    throw new Error(`Catálogo publicado inválido:\n${errors.join("\n")}`);
  }

  return catalog;
}

const defaultClientFactory: CatalogClientFactory = (configuration) =>
  createClient(configuration);

export async function loadPublishedCatalog(
  options: LoadPublishedCatalogOptions = {},
): Promise<Catalogo> {
  if (options.fixture) {
    return validatePublishedCatalog(structuredClone(options.fixture));
  }

  const projectId =
    options.projectId ?? import.meta.env.SANITY_STUDIO_PROJECT_ID;
  const dataset = options.dataset ?? import.meta.env.SANITY_STUDIO_DATASET;
  if (!projectId || !dataset) {
    throw new Error(
      "Defina SANITY_STUDIO_PROJECT_ID e SANITY_STUDIO_DATASET para carregar o catálogo.",
    );
  }

  const client = (options.clientFactory ?? defaultClientFactory)({
    projectId,
    dataset,
    apiVersion: "2026-03-25",
    perspective: "published",
    useCdn: false,
  });

  let response: unknown;
  try {
    response = await client.fetch<unknown>(publishedCatalogQuery);
  } catch (cause) {
    throw new Error("Não foi possível carregar o catálogo publicado.", {
      cause,
    });
  }

  return validatePublishedCatalog(normalizeCatalog(response));
}
