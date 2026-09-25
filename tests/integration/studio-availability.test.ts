import { describe, expect, it, vi } from "vitest";
import type { DocumentActionComponent } from "sanity";

import {
  archiveOffer,
  archiveOfferAction,
  duplicateOffer,
  duplicateOfferAction,
  republishOffer,
  republishOfferAction,
  resolveOfferDocumentActions,
  type AvailabilityClient,
} from "../../studio/actions/availability";
import {
  publishOfferAction,
  type OfferPublicationMetadata,
} from "../../studio/actions/publish";
import type { SanityOfferDocument } from "../../studio/validation/offer";

const referencia = (_ref: string) => ({ _type: "reference" as const, _ref });

const metadados: OfferPublicationMetadata = {
  primeiraPublicacaoEm: "2026-09-25T15:00:00.000Z",
  slugInicial: "direito-administrativo",
  materialIdInicial: "material-a",
};

function ofertaPublicada(): SanityOfferDocument & {
  metadadosPublicacao: OfferPublicationMetadata;
} {
  return {
    _id: "oferta-1",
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
    metadadosPublicacao: metadados,
  };
}

function availabilityClient() {
  const transaction = {
    patch: vi.fn(),
    create: vi.fn(),
    createOrReplace: vi.fn(),
    delete: vi.fn(),
    commit: vi.fn(async () => ({})),
  };
  transaction.patch.mockReturnValue(transaction);
  transaction.create.mockReturnValue(transaction);
  transaction.createOrReplace.mockReturnValue(transaction);
  transaction.delete.mockReturnValue(transaction);

  return {
    client: {
      transaction: vi.fn(() => transaction),
    } as AvailabilityClient,
    transaction,
  };
}

describe("ações de disponibilidade da oferta", () => {
  it("arquiva somente a oferta, sem alterar material ou pacotes relacionados", async () => {
    const { client, transaction } = availabilityClient();
    const onComplete = vi.fn();

    const result = await archiveOffer(
      { id: "oferta-1" },
      { client, onComplete },
    );

    expect(result).toEqual({ ok: true });
    expect(transaction.patch).toHaveBeenCalledOnce();
    expect(transaction.patch).toHaveBeenCalledWith("oferta-1", {
      set: { disponibilidade: "arquivada" },
    });
    expect(transaction.create).not.toHaveBeenCalled();
    expect(transaction.createOrReplace).not.toHaveBeenCalled();
    expect(transaction.delete).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("republica uma oferta arquivada somente depois de revalidar pelas regras de publicação", async () => {
    const published = {
      ...ofertaPublicada(),
      disponibilidade: "arquivada" as const,
    };
    const validate = vi.fn(async () => []);
    const onComplete = vi.fn();
    const { client, transaction } = availabilityClient();

    const result = await republishOffer(
      { id: "oferta-1", published },
      {
        client,
        validate,
        now: () => "2026-09-26T15:00:00.000Z",
        onComplete,
      },
    );

    expect(result).toEqual({ ok: true });
    expect(validate).toHaveBeenCalledWith(
      expect.objectContaining({ disponibilidade: "publicada" }),
    );
    expect(transaction.createOrReplace).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: "oferta-1",
        disponibilidade: "publicada",
        metadadosPublicacao: metadados,
      }),
    );
    expect(onComplete).toHaveBeenCalledOnce();
  });

  it("duplica como novo draft sem identidade, revisão, metadados ou endereço herdados", async () => {
    const source = {
      ...ofertaPublicada(),
      _rev: "revisao-antiga",
      _createdAt: "2026-09-25T15:00:00.000Z",
      _updatedAt: "2026-09-25T15:00:00.000Z",
    };
    const { client, transaction } = availabilityClient();
    const onComplete = vi.fn();

    const result = await duplicateOffer(source, {
      client,
      newDocumentId: () => "oferta-nova",
      onComplete,
    });

    expect(result).toEqual({ ok: true, draftId: "drafts.oferta-nova" });
    expect(transaction.create).toHaveBeenCalledWith(
      expect.objectContaining({
        _id: "drafts.oferta-nova",
        _type: "oferta",
        titulo: "Direito Administrativo",
        material: referencia("material-a"),
      }),
    );
    const duplicated = transaction.create.mock.calls[0][0];
    expect(duplicated).not.toHaveProperty("_rev");
    expect(duplicated).not.toHaveProperty("_createdAt");
    expect(duplicated).not.toHaveProperty("_updatedAt");
    expect(duplicated).not.toHaveProperty("metadadosPublicacao");
    expect(duplicated).not.toHaveProperty("slug");
    expect(onComplete).toHaveBeenCalledWith("drafts.oferta-nova");
  });

  it("substitui publicação e duplicação e remove apagar/despublicar das ofertas", () => {
    const action = (name: string) =>
      Object.assign(() => null, { action: name }) as DocumentActionComponent;
    const discardChanges = action("discardChanges");

    const resolved = resolveOfferDocumentActions([
      action("publish"),
      action("duplicate"),
      action("delete"),
      action("unpublish"),
      discardChanges,
    ]);

    expect(resolved).toEqual([
      publishOfferAction,
      duplicateOfferAction,
      discardChanges,
      archiveOfferAction,
      republishOfferAction,
    ]);
  });
});
