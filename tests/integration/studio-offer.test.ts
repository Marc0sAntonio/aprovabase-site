import { describe, expect, it } from "vitest";

import type { Cargo, Concurso, Material } from "../../shared/catalog/types";
import {
  validateStudioOffer,
  type SanityOfferDocument,
  type StudioCatalog,
} from "../../studio/validation/offer";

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
    id: "cargo-fiscal",
    nome: "Fiscal",
    identificador: "fiscal",
    concursoId: "concurso-2",
  },
];

const materiais: Material[] = [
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
    cargoIds: ["cargo-analista", "cargo-tecnico"],
  },
  {
    id: "material-b",
    titulo: "Língua Portuguesa",
    descricao: "Gramática e interpretação.",
    conteudoIncluido: ["Gramática", "Interpretação"],
    amostraPublica: {
      nomeArquivo: "lingua-portuguesa.pdf",
      url: "https://cdn.sanity.io/files/projeto/producao/lingua-portuguesa.pdf",
    },
    concursoId: "concurso-1",
    cargoIds: ["cargo-analista"],
  },
  {
    id: "material-outro",
    titulo: "Legislação municipal",
    descricao: "Legislação da prefeitura.",
    conteudoIncluido: ["Leis locais"],
    amostraPublica: {
      nomeArquivo: "legislacao.pdf",
      url: "https://cdn.sanity.io/files/projeto/producao/legislacao.pdf",
    },
    concursoId: "concurso-2",
    cargoIds: ["cargo-fiscal"],
  },
];

const catalogo: StudioCatalog = { concursos, cargos, materiais };

const referencia = (_ref: string) => ({ _type: "reference" as const, _ref });

it("valida preço anterior opcional ao publicar pelo Studio", () => {
  const oferta = ofertaIndividual();
  oferta.precoAnteriorCentavos = 4990;
  expect(validateStudioOffer(oferta, catalogo, "publish")).toEqual([]);
  oferta.precoAnteriorCentavos = oferta.precoCentavos;
  expect(validateStudioOffer(oferta, catalogo, "publish")).toContain(
    "ofertas[0].precoAnteriorCentavos: deve ser um inteiro maior que o preço atual",
  );
});

function ofertaIndividual(): SanityOfferDocument {
  return {
    _type: "oferta",
    tipo: "individual",
    titulo: "Direito Administrativo",
    slug: { _type: "slug", current: "direito-administrativo" },
    resumo: "Material individual.",
    descricao: "Material completo de direito administrativo.",
    precoCentavos: 2990,
    urlHotmart: "https://pay.hotmart.com/individual",
    disponibilidade: "publicada",
    concurso: referencia("concurso-1"),
    cargos: [referencia("cargo-analista")],
    material: referencia("material-a"),
  };
}

function ofertaPacote(): SanityOfferDocument {
  return {
    ...ofertaIndividual(),
    tipo: "pacote",
    titulo: "Pacote completo",
    slug: { _type: "slug", current: "pacote-completo" },
    resumo: "Dois materiais.",
    descricao: "Pacote para analistas.",
    precoCentavos: 4990,
    urlHotmart: "https://pay.hotmart.com/pacote",
    material: undefined,
    materiais: [referencia("material-a"), referencia("material-b")],
  };
}

describe("validateStudioOffer", () => {
  it("permite manter um rascunho incompleto sem tratá-lo como oferta publicada", () => {
    expect(validateStudioOffer({ _type: "oferta" }, catalogo, "draft")).toEqual(
      [],
    );
  });

  it("aceita publicações individual e pacote completas", () => {
    expect(
      validateStudioOffer(ofertaIndividual(), catalogo, "publish"),
    ).toEqual([]);
    expect(validateStudioOffer(ofertaPacote(), catalogo, "publish")).toEqual(
      [],
    );
  });

  it("recusa campos públicos, preço e link inválidos na publicação", () => {
    const oferta = ofertaIndividual();
    oferta.titulo = "";
    oferta.resumo = "";
    oferta.precoCentavos = 2990.5;
    oferta.urlHotmart = "http://pay.hotmart.com/individual";

    expect(validateStudioOffer(oferta, catalogo, "publish")).toEqual(
      expect.arrayContaining([
        "ofertas[0].titulo: campo obrigatório para publicação",
        "ofertas[0].resumo: campo obrigatório para publicação",
        "ofertas[0].precoCentavos: deve ser um inteiro positivo",
        "ofertas[0].urlHotmart: deve ser uma URL HTTPS da Hotmart",
      ]),
    );
  });

  it("recusa referências ausentes e relações incompatíveis na oferta individual", () => {
    const oferta = ofertaIndividual();
    oferta.cargos = [
      referencia("cargo-fiscal"),
      referencia("cargo-inexistente"),
    ];
    oferta.material = referencia("material-outro");

    expect(validateStudioOffer(oferta, catalogo, "publish")).toEqual(
      expect.arrayContaining([
        "ofertas[0].cargoIds[0]: cargo pertence a outro concurso",
        "ofertas[0].cargoIds[1]: cargo não encontrado",
        "ofertas[0].materialId: material pertence a outro concurso",
      ]),
    );
  });

  it("recusa pacote vazio, duplicado ou incompatível com os cargos", () => {
    const vazio = ofertaPacote();
    vazio.materiais = [];

    const duplicado = ofertaPacote();
    duplicado.materiais = [referencia("material-a"), referencia("material-a")];

    const incompativel = ofertaPacote();
    incompativel.cargos = [referencia("cargo-tecnico")];

    expect(validateStudioOffer(vazio, catalogo, "publish")).toContain(
      "ofertas[0].materialIds: pacote deve conter pelo menos um material",
    );
    expect(validateStudioOffer(duplicado, catalogo, "publish")).toContain(
      "ofertas[0].materialIds: contém materiais duplicados",
    );
    expect(validateStudioOffer(incompativel, catalogo, "publish")).toContain(
      "ofertas[0].materialIds[1]: material não atende a todos os cargos",
    );
  });
});
