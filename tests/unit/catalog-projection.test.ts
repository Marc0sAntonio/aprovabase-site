import { describe, expect, it } from "vitest";

import type { Catalogo } from "../../shared/catalog/validate";
import {
  projectCatalog,
  selectContestOffers,
} from "../../src/lib/catalog/project";

function catalogo(): Catalogo {
  return {
    concursos: [
      { id: "concurso-1", nome: "Tribunal", slug: "tribunal" },
      { id: "concurso-2", nome: "Prefeitura", slug: "prefeitura" },
    ],
    cargos: [
      {
        id: "cargo-analista",
        nome: "Analista",
        identificador: "analista",
        concursoId: "concurso-1",
      },
      {
        id: "cargo-tecnico",
        nome: "Técnico",
        identificador: "tecnico",
        concursoId: "concurso-1",
      },
      {
        id: "cargo-fiscal",
        nome: "Fiscal",
        identificador: "fiscal",
        concursoId: "concurso-2",
      },
    ],
    materiais: [
      {
        id: "material-a",
        titulo: "Direito Administrativo",
        descricao: "Teoria e questões.",
        conteudoIncluido: ["Teoria"],
        amostraPublica: {
          nomeArquivo: "direito.pdf",
          url: "https://cdn.sanity.io/direito.pdf",
        },
        concursoId: "concurso-1",
        cargoIds: ["cargo-analista", "cargo-tecnico"],
      },
      {
        id: "material-b",
        titulo: "Português",
        descricao: "Gramática.",
        conteudoIncluido: ["Gramática"],
        amostraPublica: {
          nomeArquivo: "portugues.pdf",
          url: "https://cdn.sanity.io/portugues.pdf",
        },
        concursoId: "concurso-1",
        cargoIds: ["cargo-analista"],
      },
    ],
    ofertas: [
      {
        id: "individual-a",
        tipo: "individual",
        titulo: "Direito Administrativo",
        slug: "direito-administrativo",
        resumo: "Material individual.",
        descricao: "Material completo.",
        precoCentavos: 2990,
        urlHotmart: "https://pay.hotmart.com/a",
        disponibilidade: "arquivada",
        concursoId: "concurso-1",
        cargoIds: ["cargo-analista", "cargo-tecnico"],
        materialId: "material-a",
        metadadosPublicacao: {
          primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
          slugInicial: "direito-administrativo",
          materialIdInicial: "material-a",
        },
      },
      {
        id: "pacote-1",
        tipo: "pacote",
        titulo: "Pacote completo",
        slug: "pacote-completo",
        resumo: "Dois materiais.",
        descricao: "Pacote para analistas.",
        precoCentavos: 4990,
        urlHotmart: "https://pay.hotmart.com/pacote",
        disponibilidade: "publicada",
        concursoId: "concurso-1",
        cargoIds: ["cargo-analista"],
        materialIds: ["material-a", "material-b"],
        metadadosPublicacao: {
          primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
          slugInicial: "pacote-completo",
          materialIdsIniciais: ["material-a", "material-b"],
        },
      },
    ],
  };
}

describe("projectCatalog", () => {
  it("lista somente concursos com oferta disponível", () => {
    const projection = projectCatalog(catalogo());

    expect(projection.contests.map(({ contest }) => contest.slug)).toEqual([
      "tribunal",
    ]);
    expect(
      projection.contests[0].offers.map(({ offer }) => offer.slug),
    ).toEqual(["pacote-completo"]);
  });

  it("mantém páginas próprias de ofertas arquivadas fora da vitrine", () => {
    const projection = projectCatalog(catalogo());

    expect(projection.offerPages.map(({ offer }) => offer.slug)).toEqual([
      "direito-administrativo",
      "pacote-completo",
    ]);
    expect(
      projection.contests[0].offers.some(
        ({ offer }) => offer.slug === "direito-administrativo",
      ),
    ).toBe(false);
  });

  it("resolve materiais do pacote mesmo com a oferta individual arquivada", () => {
    const projection = projectCatalog(catalogo());
    const packagePage = projection.offerPages.find(
      ({ offer }) => offer.slug === "pacote-completo",
    );

    expect(packagePage?.materials.map(({ id }) => id)).toEqual([
      "material-a",
      "material-b",
    ]);
  });

  it("filtra ofertas pelo concurso e cargo identificados", () => {
    const projection = projectCatalog(catalogo());

    expect(
      selectContestOffers(projection, "tribunal", "analista").map(
        ({ offer }) => offer.slug,
      ),
    ).toEqual(["pacote-completo"]);
    expect(selectContestOffers(projection, "tribunal", "tecnico")).toEqual([]);
    expect(selectContestOffers(projection, "prefeitura", "fiscal")).toEqual([]);
  });

  it("ordena ofertas publicadas do maior para o menor preço", () => {
    const catalog = catalogo();
    catalog.ofertas[0].disponibilidade = "publicada";

    const projection = projectCatalog(catalog);

    expect(
      projection.contests[0].offers.map(({ offer }) => offer.precoCentavos),
    ).toEqual([4990, 2990]);
    expect(
      selectContestOffers(projection, "tribunal", "analista").map(
        ({ offer }) => offer.precoCentavos,
      ),
    ).toEqual([4990, 2990]);
  });
});
