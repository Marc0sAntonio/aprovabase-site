import { describe, expect, it } from "vitest";

import type {
  Cargo,
  Concurso,
  Material,
  Oferta,
} from "../../shared/catalog/types";
import { validateCatalog, type Catalogo } from "../../shared/catalog/validate";

const concursos: Concurso[] = [
  { id: "concurso-1", nome: "Tribunal", slug: "tribunal" },
  { id: "concurso-2", nome: "Prefeitura", slug: "prefeitura" },
];

const cargos: Cargo[] = [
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
    id: "cargo-outro",
    nome: "Fiscal",
    identificador: "fiscal",
    concursoId: "concurso-2",
  },
];

const materiais: Material[] = [
  {
    id: "material-a",
    titulo: "Direito Administrativo",
    descricao: "Conteúdo de direito administrativo.",
    conteudoIncluido: ["Teoria", "Questões"],
    amostraPublica: {
      nomeArquivo: "direito-administrativo.pdf",
      url: "https://cdn.sanity.io/files/projeto/producao/direito-administrativo.pdf",
    },
    concursoId: "concurso-1",
    cargoIds: ["cargo-analista", "cargo-tecnico"],
  },
  {
    id: "material-b",
    titulo: "Língua Portuguesa",
    descricao: "Conteúdo de língua portuguesa.",
    conteudoIncluido: ["Gramática", "Interpretação"],
    amostraPublica: {
      nomeArquivo: "lingua-portuguesa.pdf",
      url: "https://cdn.sanity.io/files/projeto/producao/lingua-portuguesa.pdf",
    },
    concursoId: "concurso-1",
    cargoIds: ["cargo-analista", "cargo-tecnico"],
  },
];

const ofertas: Oferta[] = [
  {
    id: "oferta-individual",
    tipo: "individual",
    titulo: "Direito Administrativo",
    slug: "direito-administrativo",
    resumo: "Material individual.",
    descricao: "Material completo de direito administrativo.",
    precoCentavos: 2990,
    urlHotmart: "https://pay.hotmart.com/individual",
    disponibilidade: "publicada",
    concursoId: "concurso-1",
    cargoIds: ["cargo-analista", "cargo-tecnico"],
    materialId: "material-a",
    metadadosPublicacao: {
      primeiraPublicacaoEm: "2026-09-25T12:00:00.000Z",
      slugInicial: "direito-administrativo",
      materialIdInicial: "material-a",
    },
  },
  {
    id: "oferta-pacote",
    tipo: "pacote",
    titulo: "Pacote completo",
    slug: "pacote-completo",
    resumo: "Dois materiais.",
    descricao: "Pacote completo para o concurso.",
    precoCentavos: 4990,
    urlHotmart: "https://pay.hotmart.com/pacote",
    disponibilidade: "publicada",
    concursoId: "concurso-1",
    cargoIds: ["cargo-analista", "cargo-tecnico"],
    materialIds: ["material-a", "material-b"],
    metadadosPublicacao: {
      primeiraPublicacaoEm: "2026-09-25T12:00:00.000Z",
      slugInicial: "pacote-completo",
      materialIdsIniciais: ["material-a", "material-b"],
    },
  },
];

function catalogoValido(): Catalogo {
  return structuredClone({ concursos, cargos, materiais, ofertas });
}

describe("validateCatalog", () => {
  it("aceita preço anterior opcional e recusa valores que não representam redução", () => {
    const catalogo = catalogoValido();
    const oferta = catalogo.ofertas[0];
    expect(validateCatalog(catalogo)).toEqual([]);
    Object.assign(oferta, {
      precoAnteriorCentavos: oferta.precoCentavos + 1000,
    });
    expect(validateCatalog(catalogo)).toEqual([]);
    for (const value of [
      0,
      -100,
      4990.5,
      oferta.precoCentavos,
      oferta.precoCentavos - 1,
    ]) {
      Object.assign(oferta, { precoAnteriorCentavos: value });
      expect(validateCatalog(catalogo)).toContain(
        "ofertas[0].precoAnteriorCentavos: deve ser um inteiro maior que o preço atual",
      );
    }
  });
  it("aceita um catálogo publicado válido", () => {
    expect(validateCatalog(catalogoValido())).toEqual([]);
  });

  it("recusa referências ausentes", () => {
    const catalogo = catalogoValido();
    catalogo.ofertas[0].cargoIds = ["cargo-inexistente"];
    if (catalogo.ofertas[0].tipo === "individual") {
      catalogo.ofertas[0].materialId = "material-inexistente";
    }

    expect(validateCatalog(catalogo)).toEqual(
      expect.arrayContaining([
        "ofertas[0].cargoIds[0]: cargo não encontrado",
        "ofertas[0].materialId: material não encontrado",
      ]),
    );
  });

  it("recusa cargos e materiais incompatíveis com o concurso", () => {
    const catalogo = catalogoValido();
    catalogo.materiais[0].cargoIds = ["cargo-outro"];
    catalogo.ofertas[0].cargoIds = ["cargo-outro"];

    expect(validateCatalog(catalogo)).toEqual(
      expect.arrayContaining([
        "materiais[0].cargoIds[0]: cargo pertence a outro concurso",
        "ofertas[0].cargoIds[0]: cargo pertence a outro concurso",
      ]),
    );
  });

  it("recusa materiais e cargos duplicados", () => {
    const catalogo = catalogoValido();
    const pacote = catalogo.ofertas[1];
    if (pacote.tipo === "pacote") {
      pacote.materialIds = ["material-a", "material-a"];
      pacote.cargoIds = ["cargo-analista", "cargo-analista"];
    }

    expect(validateCatalog(catalogo)).toEqual(
      expect.arrayContaining([
        "ofertas[1].materialIds: contém materiais duplicados",
        "ofertas[1].cargoIds: contém cargos duplicados",
      ]),
    );
  });

  it("recusa preços não positivos ou não inteiros", () => {
    const catalogo = catalogoValido();
    catalogo.ofertas[0].precoCentavos = 0;
    catalogo.ofertas[1].precoCentavos = 4990.5;

    expect(validateCatalog(catalogo)).toEqual(
      expect.arrayContaining([
        "ofertas[0].precoCentavos: deve ser um inteiro positivo",
        "ofertas[1].precoCentavos: deve ser um inteiro positivo",
      ]),
    );
  });

  it("recusa URLs Hotmart inválidas ou sem HTTPS", () => {
    const catalogo = catalogoValido();
    catalogo.ofertas[0].urlHotmart = "não-é-url";
    catalogo.ofertas[1].urlHotmart = "http://pay.hotmart.com/pacote";

    expect(validateCatalog(catalogo)).toEqual(
      expect.arrayContaining([
        "ofertas[0].urlHotmart: deve ser uma URL HTTPS da Hotmart",
        "ofertas[1].urlHotmart: deve ser uma URL HTTPS da Hotmart",
      ]),
    );
  });

  it("recusa amostra que não seja um PDF público por HTTPS", () => {
    const catalogo = catalogoValido();
    catalogo.materiais[0].amostraPublica = {
      nomeArquivo: "amostra.txt",
      url: "http://cdn.sanity.io/files/projeto/producao/amostra.txt",
    };

    expect(validateCatalog(catalogo)).toContain(
      "materiais[0].amostraPublica: deve ser um PDF público por HTTPS",
    );
  });

  it("aceita material sem amostra pública", () => {
    const catalogo = catalogoValido();
    const material = catalogo.materiais[0] as Omit<Material, "amostraPublica"> &
      Partial<Pick<Material, "amostraPublica">>;
    delete material.amostraPublica;

    expect(validateCatalog(catalogo)).toEqual([]);
  });

  it("recusa oferta incompleta na publicação", () => {
    const catalogo = catalogoValido();
    catalogo.ofertas[0].titulo = "";
    catalogo.ofertas[0].urlHotmart = "";

    expect(validateCatalog(catalogo)).toEqual(
      expect.arrayContaining([
        "ofertas[0].titulo: campo obrigatório para publicação",
        "ofertas[0].urlHotmart: campo obrigatório para publicação",
      ]),
    );
  });

  it("recusa pacote sem materiais", () => {
    const catalogo = catalogoValido();
    const pacote = catalogo.ofertas[1];
    if (pacote.tipo === "pacote") {
      pacote.materialIds = [];
      pacote.metadadosPublicacao.materialIdsIniciais = [];
    }

    expect(validateCatalog(catalogo)).toContain(
      "ofertas[1].materialIds: pacote deve conter pelo menos um material",
    );
  });

  it("recusa mudança da composição congelada de um pacote", () => {
    const catalogo = catalogoValido();
    const pacote = catalogo.ofertas[1];
    if (pacote.tipo === "pacote") {
      pacote.materialIds = ["material-b", "material-a"];
    }

    expect(validateCatalog(catalogo)).toContain(
      "ofertas[1].materialIds: composição difere da publicação inicial",
    );
  });

  it("recusa mudança do slug congelado na primeira publicação", () => {
    const catalogo = catalogoValido();
    catalogo.ofertas[0].slug = "novo-endereco";

    expect(validateCatalog(catalogo)).toContain(
      "ofertas[0].slug: endereço difere da publicação inicial",
    );
  });

  it("mantém o pacote válido quando a oferta avulsa é arquivada", () => {
    const catalogo = catalogoValido();
    catalogo.ofertas[0].disponibilidade = "arquivada";

    expect(validateCatalog(catalogo)).toEqual([]);
  });
});
