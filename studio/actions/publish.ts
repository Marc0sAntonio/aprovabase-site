import { useState } from "react";
import { useClient, type DocumentActionComponent } from "sanity";

import {
  validateOfferForPublication,
  type SanityOfferDocument,
} from "../validation/offer";

interface PublicationMetadataBase {
  primeiraPublicacaoEm: string;
  slugInicial: string;
}

export type OfferPublicationMetadata = PublicationMetadataBase &
  (
    | {
        materialIdInicial: string;
        materialIdsIniciais?: never;
      }
    | {
        materialIdInicial?: never;
        materialIdsIniciais: string[];
      }
  );

type PublishedOfferDocument = SanityOfferDocument & {
  metadadosPublicacao?: OfferPublicationMetadata;
};

export interface OfferPublishTransaction {
  createOrReplace(document: Record<string, unknown>): OfferPublishTransaction;
  delete(documentId: string): OfferPublishTransaction;
  commit(options: { visibility: "sync" }): Promise<unknown>;
}

export interface OfferPublishClient {
  transaction(): OfferPublishTransaction;
}

interface PublishInput {
  id: string;
  draft: SanityOfferDocument;
  published: PublishedOfferDocument | null;
}

interface PublishDependencies {
  client: OfferPublishClient;
  validate(document: SanityOfferDocument): Promise<string[]>;
  now(): string;
  onComplete(): void;
}

export type PublishResult =
  | { ok: true }
  | {
      ok: false;
      errors: string[];
    };

function referenceId(reference: { _ref?: string } | undefined): string {
  return reference?._ref ?? "";
}

function sameSequence(current: string[], initial: string[]): boolean {
  return (
    current.length === initial.length &&
    current.every((value, index) => value === initial[index])
  );
}

function createInitialMetadata(
  document: SanityOfferDocument,
  publishedAt: string,
): OfferPublicationMetadata {
  const base = {
    primeiraPublicacaoEm: publishedAt,
    slugInicial: document.slug?.current ?? "",
  };

  if (document.tipo === "pacote") {
    return {
      ...base,
      materialIdsIniciais: (document.materiais ?? []).map(referenceId),
    };
  }

  return {
    ...base,
    materialIdInicial: referenceId(document.material),
  };
}

function immutablePublicationErrors(
  document: SanityOfferDocument,
  metadata: OfferPublicationMetadata,
): string[] {
  const errors: string[] = [];

  if (document.slug?.current !== metadata.slugInicial) {
    errors.push("slug: endereço difere da publicação inicial");
  }

  if ("materialIdInicial" in metadata) {
    if (
      document.tipo !== "individual" ||
      referenceId(document.material) !== metadata.materialIdInicial
    ) {
      errors.push("material: material difere da publicação inicial");
    }
  } else {
    const materialIds = (document.materiais ?? []).map(referenceId);
    if (
      document.tipo !== "pacote" ||
      !sameSequence(materialIds, metadata.materialIdsIniciais)
    ) {
      errors.push("materiais: composição difere da publicação inicial");
    }
  }

  return errors;
}

function publicationDocument(
  id: string,
  draft: SanityOfferDocument,
  metadata: OfferPublicationMetadata,
): Record<string, unknown> {
  const content = Object.fromEntries(
    Object.entries(draft).filter(([field]) => !field.startsWith("_")),
  );

  return {
    ...content,
    _id: id,
    _type: "oferta",
    metadadosPublicacao: metadata,
  };
}

export async function executeOfferPublish(
  input: PublishInput,
  dependencies: PublishDependencies,
): Promise<PublishResult> {
  try {
    const validationErrors = await dependencies.validate(input.draft);
    if (validationErrors.length > 0) {
      return { ok: false, errors: validationErrors };
    }

    const metadata = input.published?.metadadosPublicacao;
    if (input.published && !metadata) {
      return {
        ok: false,
        errors: [
          "metadadosPublicacao: dados da publicação inicial não encontrados",
        ],
      };
    }

    if (metadata) {
      const immutableErrors = immutablePublicationErrors(input.draft, metadata);
      if (immutableErrors.length > 0) {
        return { ok: false, errors: immutableErrors };
      }
    }

    const persistedMetadata =
      metadata ?? createInitialMetadata(input.draft, dependencies.now());
    const draftId = input.draft._id ?? `drafts.${input.id}`;
    const transaction = dependencies.client.transaction();

    transaction
      .createOrReplace(
        publicationDocument(input.id, input.draft, persistedMetadata),
      )
      .delete(draftId);
    await transaction.commit({ visibility: "sync" });
    dependencies.onComplete();

    return { ok: true };
  } catch {
    return {
      ok: false,
      errors: ["Não foi possível concluir a publicação."],
    };
  }
}

export const publishOfferAction: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion: "2026-03-25" });
  const [publishing, setPublishing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  return {
    label: publishing ? "Publicando…" : "Publicar",
    tone: "positive",
    disabled: !props.draft || publishing,
    onHandle: () => {
      if (!props.draft) return;

      setPublishing(true);
      setErrors([]);
      void executeOfferPublish(
        {
          id: props.id,
          draft: props.draft as SanityOfferDocument,
          published: props.published as PublishedOfferDocument | null,
        },
        {
          client: client as unknown as OfferPublishClient,
          validate: (document) =>
            validateOfferForPublication(document, {
              getClient: () => client,
            }),
          now: () => new Date().toISOString(),
          onComplete: () => setPublishing(false),
        },
      ).then((result) => {
        if (!result.ok) {
          setPublishing(false);
          setErrors(result.errors);
        }
      });
    },
    dialog:
      errors.length > 0
        ? {
            type: "dialog",
            header: "Não foi possível publicar",
            content: errors.join("\n"),
            onClose: () => setErrors([]),
          }
        : undefined,
  };
};

publishOfferAction.action = "publish";
