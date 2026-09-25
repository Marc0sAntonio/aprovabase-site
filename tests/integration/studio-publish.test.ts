import { describe, expect, it, vi } from "vitest";

import {
  executeOfferPublish,
  type OfferPublishClient,
  type OfferPublicationMetadata,
} from "../../studio/actions/publish";
import type { SanityOfferDocument } from "../../studio/validation/offer";

const referencia = (_ref: string) => ({ _type: "reference" as const, _ref });

function ofertaIndividual(): SanityOfferDocument {
  return {
    _id: "drafts.oferta-1",
    _type: "oferta",
    tipo: "individual",
    titulo: "Direito Administrativo",
    slug: { _type: "slug", current: "direito-administrativo" },
    resumo: "Material individual.",
    descricao: "Material completo.",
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
    material: undefined,
    materiais: [referencia("material-a"), referencia("material-b")],
  };
}

function metadadosIndividual(): OfferPublicationMetadata {
  return {
    primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
    slugInicial: "direito-administrativo",
    materialIdInicial: "material-a",
  };
}

function metadadosPacote(): OfferPublicationMetadata {
  return {
    primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
    slugInicial: "pacote-completo",
    materialIdsIniciais: ["material-a", "material-b"],
  };
}

function clientWithCommit(commit: () => Promise<unknown> = async () => ({})) {
  const transaction = {
    createOrReplace: vi.fn(),
    delete: vi.fn(),
    commit: vi.fn(commit),
  };
  transaction.createOrReplace.mockReturnValue(transaction);
  transaction.delete.mockReturnValue(transaction);

  return {
    client: {
      transaction: vi.fn(() => transaction),
    } as OfferPublishClient,
    transaction,
  };
}

describe("executeOfferPublish", () => {
  it("valida e publica pela primeira vez com metadados persistidos na mesma transação", async () => {
    const draft = ofertaIndividual();
    const validate = vi.fn(async () => []);
    const onComplete = vi.fn();
    const { client, transaction } = clientWithCommit();

    const result = await executeOfferPublish(
      { id: "oferta-1", draft, published: null },
      {
        client,
        validate,
        now: () => "2026-09-25T15:00:00.000Z",
        onComplete,
      },
    );

    expect(result).toEqual({ ok: true });
    expect(validate).toHaveBeenCalledWith(draft);
    expect(transaction.createOrReplace).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: "oferta-1",
        metadadosPublicacao: metadadosIndividual(),
      }),
    );
    expect(transaction.delete).toHaveBeenCalledWith("drafts.oferta-1");
    expect(transaction.commit).toHaveBeenCalledWith({ visibility: "sync" });
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("republica texto, preço, link e disponibilidade preservando os metadados iniciais", async () => {
    const published = {
      ...ofertaIndividual(),
      _id: "oferta-1",
      metadadosPublicacao: metadadosIndividual(),
    };
    const draft = {
      ...published,
      _id: "drafts.oferta-1",
      titulo: "Direito Administrativo atualizado",
      descricao: "Nova descrição.",
      precoCentavos: 3490,
      urlHotmart: "https://pay.hotmart.com/novo-link",
      disponibilidade: "arquivada" as const,
    };
    const onComplete = vi.fn();
    const { client, transaction } = clientWithCommit();

    const result = await executeOfferPublish(
      { id: "oferta-1", draft, published },
      {
        client,
        validate: async () => [],
        now: () => "2026-09-26T15:00:00.000Z",
        onComplete,
      },
    );

    expect(result).toEqual({ ok: true });
    expect(transaction.createOrReplace).toHaveBeenCalledWith(
      expect.objectContaining({
        titulo: "Direito Administrativo atualizado",
        precoCentavos: 3490,
        urlHotmart: "https://pay.hotmart.com/novo-link",
        disponibilidade: "arquivada",
        metadadosPublicacao: metadadosIndividual(),
      }),
    );
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("interrompe a publicação inválida antes de criar a transação", async () => {
    const { client } = clientWithCommit();
    const onComplete = vi.fn();

    const result = await executeOfferPublish(
      { id: "oferta-1", draft: ofertaIndividual(), published: null },
      {
        client,
        validate: async () => ["preço inválido"],
        now: () => "2026-09-25T15:00:00.000Z",
        onComplete,
      },
    );

    expect(result).toEqual({ ok: false, errors: ["preço inválido"] });
    expect(client.transaction).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("bloqueia mudanças de slug, material individual e composição do pacote", async () => {
    const publishedIndividual = {
      ...ofertaIndividual(),
      _id: "oferta-1",
      metadadosPublicacao: metadadosIndividual(),
    };
    const publishedPackage = {
      ...ofertaPacote(),
      _id: "oferta-2",
      metadadosPublicacao: metadadosPacote(),
    };
    const { client } = clientWithCommit();
    const dependencies = {
      client,
      validate: async () => [],
      now: () => "2026-09-26T15:00:00.000Z",
      onComplete: vi.fn(),
    };

    const slugChanged = await executeOfferPublish(
      {
        id: "oferta-1",
        draft: {
          ...publishedIndividual,
          _id: "drafts.oferta-1",
          slug: { _type: "slug", current: "outro-endereco" },
        },
        published: publishedIndividual,
      },
      dependencies,
    );
    const materialChanged = await executeOfferPublish(
      {
        id: "oferta-1",
        draft: {
          ...publishedIndividual,
          _id: "drafts.oferta-1",
          material: referencia("material-b"),
        },
        published: publishedIndividual,
      },
      dependencies,
    );
    const compositionChanged = await executeOfferPublish(
      {
        id: "oferta-2",
        draft: {
          ...publishedPackage,
          _id: "drafts.oferta-2",
          materiais: [referencia("material-b"), referencia("material-a")],
        },
        published: publishedPackage,
      },
      dependencies,
    );

    expect(slugChanged).toEqual({
      ok: false,
      errors: ["slug: endereço difere da publicação inicial"],
    });
    expect(materialChanged).toEqual({
      ok: false,
      errors: ["material: material difere da publicação inicial"],
    });
    expect(compositionChanged).toEqual({
      ok: false,
      errors: ["materiais: composição difere da publicação inicial"],
    });
    expect(client.transaction).not.toHaveBeenCalled();
    expect(dependencies.onComplete).not.toHaveBeenCalled();
  });

  it("não conclui nem anuncia sucesso quando o commit falha", async () => {
    const onComplete = vi.fn();
    const { client } = clientWithCommit(async () => {
      throw new Error("falha de rede");
    });

    const result = await executeOfferPublish(
      { id: "oferta-1", draft: ofertaIndividual(), published: null },
      {
        client,
        validate: async () => [],
        now: () => "2026-09-25T15:00:00.000Z",
        onComplete,
      },
    );

    expect(result).toEqual({
      ok: false,
      errors: ["Não foi possível concluir a publicação."],
    });
    expect(onComplete).not.toHaveBeenCalled();
  });
});
