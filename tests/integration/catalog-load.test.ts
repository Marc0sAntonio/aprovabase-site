import { describe, expect, it, vi } from "vitest";

import type { Catalogo } from "../../shared/catalog/validate";
import {
  loadPublishedCatalog,
  type CatalogClientConfiguration,
  type CatalogClientFactory,
} from "../../src/lib/catalog/load";

function respostaValida() {
  return {
    concursos: [
      { _id: "concurso-1", nome: "Tribunal", slug: { current: "tribunal" } },
    ],
    cargos: [
      {
        _id: "cargo-analista",
        nome: "Analista",
        identificador: { current: "analista" },
        concurso: { _ref: "concurso-1" },
      },
    ],
    materiais: [
      {
        _id: "material-a",
        titulo: "Direito Administrativo",
        descricao: "Teoria e questões.",
        conteudoIncluido: ["Teoria", "Questões"],
        amostraPublica: {
          nomeArquivo: "direito-administrativo.pdf",
          url: "https://cdn.sanity.io/files/projeto/producao/direito-administrativo.pdf",
        },
        concurso: { _ref: "concurso-1" },
        cargos: [{ _ref: "cargo-analista" }],
      },
    ],
    ofertas: [
      {
        _id: "oferta-1",
        tipo: "individual",
        titulo: "Direito Administrativo",
        slug: { current: "direito-administrativo" },
        resumo: "Material individual.",
        descricao: "Material completo.",
        precoCentavos: 2990,
        urlHotmart: "https://pay.hotmart.com/individual",
        disponibilidade: "publicada",
        concurso: { _ref: "concurso-1" },
        cargos: [{ _ref: "cargo-analista" }],
        material: { _ref: "material-a" },
        metadadosPublicacao: {
          primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
          slugInicial: "direito-administrativo",
          materialIdInicial: "material-a",
        },
      },
    ],
  };
}

function catalogoNormalizado(): Catalogo {
  return {
    concursos: [{ id: "concurso-1", nome: "Tribunal", slug: "tribunal" }],
    cargos: [
      {
        id: "cargo-analista",
        nome: "Analista",
        identificador: "analista",
        concursoId: "concurso-1",
      },
    ],
    materiais: [
      {
        id: "material-a",
        titulo: "Direito Administrativo",
        descricao: "Teoria e questões.",
        conteudoIncluido: ["Teoria", "Questões"],
        amostraPublica: {
          nomeArquivo: "direito-administrativo.pdf",
          url: "https://cdn.sanity.io/files/projeto/producao/direito-administrativo.pdf",
        },
        concursoId: "concurso-1",
        cargoIds: ["cargo-analista"],
      },
    ],
    ofertas: [
      {
        id: "oferta-1",
        tipo: "individual",
        titulo: "Direito Administrativo",
        slug: "direito-administrativo",
        resumo: "Material individual.",
        descricao: "Material completo.",
        precoCentavos: 2990,
        urlHotmart: "https://pay.hotmart.com/individual",
        disponibilidade: "publicada",
        concursoId: "concurso-1",
        cargoIds: ["cargo-analista"],
        materialId: "material-a",
        metadadosPublicacao: {
          primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
          slugInicial: "direito-administrativo",
          materialIdInicial: "material-a",
        },
      },
    ],
  };
}

function factoryReturning(response: unknown) {
  const fetch = vi.fn(async (_query: string) => response);
  const factoryMock = vi.fn((_configuration: CatalogClientConfiguration) => ({
    fetch,
  }));
  const factory = factoryMock as CatalogClientFactory & typeof factoryMock;

  return { factory, fetch };
}

describe("loadPublishedCatalog", () => {
  it("preserva preço anterior preenchido e aceita campo vazio do Sanity", async () => {
    for (const value of [4990, null]) {
      const response = respostaValida();
      Object.assign(response.ofertas[0], { precoAnteriorCentavos: value });
      const { factory } = factoryReturning(response);
      const catalog = await loadPublishedCatalog({
        projectId: "projeto1",
        dataset: "production",
        clientFactory: factory,
      });
      expect(catalog.ofertas[0].precoAnteriorCentavos).toBe(value ?? undefined);
    }
  });
  it("normaliza documentos publicados para o catálogo compartilhado", async () => {
    const { factory } = factoryReturning(respostaValida());

    await expect(
      loadPublishedCatalog({
        projectId: "projeto1",
        dataset: "production",
        clientFactory: factory,
      }),
    ).resolves.toEqual(catalogoNormalizado());
  });

  it("carrega material publicado sem amostra", async () => {
    const response = respostaValida();
    const material = response.materiais[0] as Omit<
      (typeof response.materiais)[number],
      "amostraPublica"
    > &
      Partial<Pick<(typeof response.materiais)[number], "amostraPublica">>;
    delete material.amostraPublica;
    const expected = catalogoNormalizado();
    delete expected.materiais[0].amostraPublica;
    const { factory } = factoryReturning(response);

    await expect(
      loadPublishedCatalog({
        projectId: "projeto1",
        dataset: "production",
        clientFactory: factory,
      }),
    ).resolves.toEqual(expected);
  });

  it("consulta apenas publicados sem CDN ou token de escrita", async () => {
    const { factory, fetch } = factoryReturning(respostaValida());

    await loadPublishedCatalog({
      projectId: "projeto1",
      dataset: "production",
      clientFactory: factory,
    });

    expect(factory).toHaveBeenCalledWith({
      projectId: "projeto1",
      dataset: "production",
      apiVersion: "2026-03-25",
      perspective: "published",
      useCdn: false,
    });
    expect(factory.mock.calls[0][0]).not.toHaveProperty("token");
    expect(fetch.mock.calls[0][0]).toContain('!(_id in path("drafts.**"))');
  });

  it("usa fixture somente quando ela é fornecida explicitamente", async () => {
    const factory = vi.fn(() => {
      throw new Error("o cliente não deveria ser criado");
    }) as CatalogClientFactory;
    const fixture = catalogoNormalizado();

    await expect(
      loadPublishedCatalog({ fixture, clientFactory: factory }),
    ).resolves.toEqual(fixture);
    expect(factory).not.toHaveBeenCalled();
  });

  it("recusa tanto resposta malformada quanto catálogo semanticamente inválido", async () => {
    const malformed = factoryReturning({});
    const invalidResponse = respostaValida();
    invalidResponse.ofertas[0].cargos = [{ _ref: "cargo-inexistente" }];
    const invalid = factoryReturning(invalidResponse);

    await expect(
      loadPublishedCatalog({
        projectId: "projeto1",
        dataset: "production",
        clientFactory: malformed.factory,
      }),
    ).rejects.toThrow("Resposta inválida do catálogo publicado");
    await expect(
      loadPublishedCatalog({
        projectId: "projeto1",
        dataset: "production",
        clientFactory: invalid.factory,
      }),
    ).rejects.toThrow("cargo não encontrado");
  });

  it("propaga falha de rede sem substituir por catálogo vazio", async () => {
    const fetch = vi.fn(async () => {
      throw new Error("CMS indisponível");
    });
    const factory = vi.fn(() => ({ fetch })) as CatalogClientFactory;

    await expect(
      loadPublishedCatalog({
        projectId: "projeto1",
        dataset: "production",
        clientFactory: factory,
      }),
    ).rejects.toThrow("Não foi possível carregar o catálogo publicado");
    expect(fetch).toHaveBeenCalledOnce();
  });
});
