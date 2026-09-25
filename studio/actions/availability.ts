import { useState } from "react";
import { useClient, type DocumentActionComponent } from "sanity";

import {
  executeOfferPublish,
  publishOfferAction,
  type OfferPublicationMetadata,
  type OfferPublishClient,
  type OfferPublishTransaction,
  type PublishResult,
} from "./publish";
import {
  validateOfferForPublication,
  type SanityOfferDocument,
} from "../validation/offer";

export interface AvailabilityTransaction extends OfferPublishTransaction {
  patch(
    documentId: string,
    operations: { set: Record<string, unknown> },
  ): AvailabilityTransaction;
  create(document: Record<string, unknown>): AvailabilityTransaction;
}

export interface AvailabilityClient extends OfferPublishClient {
  transaction(): AvailabilityTransaction;
}

type AvailabilityResult =
  | { ok: true }
  | {
      ok: false;
      errors: string[];
    };

interface PublishedOfferDocument extends SanityOfferDocument {
  metadadosPublicacao: OfferPublicationMetadata;
}

export async function archiveOffer(
  input: { id: string },
  dependencies: {
    client: AvailabilityClient;
    onComplete(): void;
  },
): Promise<AvailabilityResult> {
  try {
    const transaction = dependencies.client.transaction();
    transaction.patch(input.id, {
      set: { disponibilidade: "arquivada" },
    });
    await transaction.commit({ visibility: "sync" });
    dependencies.onComplete();

    return { ok: true };
  } catch {
    return {
      ok: false,
      errors: ["Não foi possível arquivar a oferta."],
    };
  }
}

export async function republishOffer(
  input: {
    id: string;
    published: PublishedOfferDocument;
    draft?: SanityOfferDocument | null;
  },
  dependencies: {
    client: OfferPublishClient;
    validate(document: SanityOfferDocument): Promise<string[]>;
    now(): string;
    onComplete(): void;
  },
): Promise<PublishResult> {
  const draft = {
    ...(input.draft ?? input.published),
    _id: `drafts.${input.id}`,
    disponibilidade: "publicada" as const,
  };

  return executeOfferPublish(
    {
      id: input.id,
      draft,
      published: input.published,
    },
    dependencies,
  );
}

export async function duplicateOffer(
  source: SanityOfferDocument,
  dependencies: {
    client: AvailabilityClient;
    newDocumentId(): string;
    onComplete(draftId: string): void;
  },
): Promise<AvailabilityResult & { draftId?: string }> {
  try {
    const cleanContent = Object.fromEntries(
      Object.entries(source).filter(
        ([field]) =>
          !field.startsWith("_") &&
          field !== "slug" &&
          field !== "metadadosPublicacao",
      ),
    );
    const documentId = dependencies.newDocumentId().replace(/^drafts\./, "");
    const draftId = `drafts.${documentId}`;
    const transaction = dependencies.client.transaction();

    transaction.create({
      ...cleanContent,
      _id: draftId,
      _type: "oferta",
    });
    await transaction.commit({ visibility: "sync" });
    dependencies.onComplete(draftId);

    return { ok: true, draftId };
  } catch {
    return {
      ok: false,
      errors: ["Não foi possível duplicar a oferta."],
    };
  }
}

export const archiveOfferAction: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion: "2026-03-25" });
  const [archiving, setArchiving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const published = props.published as PublishedOfferDocument | null;

  if (!published || published.disponibilidade === "arquivada") {
    return null;
  }

  return {
    label: archiving ? "Arquivando…" : "Arquivar oferta",
    tone: "caution",
    disabled: archiving || Boolean(props.draft),
    title: props.draft
      ? "Publique ou descarte as alterações antes de arquivar."
      : undefined,
    onHandle: () => {
      setArchiving(true);
      setErrors([]);
      void archiveOffer(
        { id: props.id },
        {
          client: client as unknown as AvailabilityClient,
          onComplete: () => setArchiving(false),
        },
      ).then((result) => {
        if (!result.ok) {
          setArchiving(false);
          setErrors(result.errors);
        }
      });
    },
    dialog:
      errors.length > 0
        ? {
            type: "dialog",
            header: "Não foi possível arquivar",
            content: errors.join("\n"),
            onClose: () => setErrors([]),
          }
        : undefined,
  };
};

export const republishOfferAction: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion: "2026-03-25" });
  const [publishing, setPublishing] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const published = props.published as PublishedOfferDocument | null;

  if (!published || published.disponibilidade !== "arquivada") {
    return null;
  }

  return {
    label: publishing ? "Republicando…" : "Republicar oferta",
    tone: "positive",
    disabled: publishing,
    onHandle: () => {
      setPublishing(true);
      setErrors([]);
      void republishOffer(
        {
          id: props.id,
          published,
          draft: props.draft as SanityOfferDocument | null,
        },
        {
          client: client as unknown as AvailabilityClient,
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
            header: "Não foi possível republicar",
            content: errors.join("\n"),
            onClose: () => setErrors([]),
          }
        : undefined,
  };
};

export const duplicateOfferAction: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion: "2026-03-25" });
  const [duplicating, setDuplicating] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const source = (props.draft ?? props.published) as SanityOfferDocument | null;

  if (!source) {
    return null;
  }

  return {
    label: duplicating ? "Duplicando…" : "Duplicar como nova oferta",
    disabled: duplicating,
    onHandle: () => {
      setDuplicating(true);
      setErrors([]);
      void duplicateOffer(source, {
        client: client as unknown as AvailabilityClient,
        newDocumentId: () => globalThis.crypto.randomUUID(),
        onComplete: () => setDuplicating(false),
      }).then((result) => {
        if (!result.ok) {
          setDuplicating(false);
          setErrors(result.errors);
        }
      });
    },
    dialog:
      errors.length > 0
        ? {
            type: "dialog",
            header: "Não foi possível duplicar",
            content: errors.join("\n"),
            onClose: () => setErrors([]),
          }
        : undefined,
  };
};

duplicateOfferAction.action = "duplicate";

export function resolveOfferDocumentActions(
  previousActions: DocumentActionComponent[],
): DocumentActionComponent[] {
  const actions = previousActions.flatMap((action) => {
    if (action.action === "delete" || action.action === "unpublish") {
      return [];
    }

    if (action.action === "publish") {
      return [publishOfferAction];
    }

    if (action.action === "duplicate") {
      return [duplicateOfferAction];
    }

    return [action];
  });

  return [...actions, archiveOfferAction, republishOfferAction];
}
