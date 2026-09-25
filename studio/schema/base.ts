import { defineArrayMember, defineField, defineType } from "sanity";

import {
  isPublicPdfSample,
  validateMaterialCargoRelations,
} from "../../shared/catalog/validate";
import { offerType } from "./offer";

interface SanityReference {
  _ref?: string;
}

interface SanityFile {
  asset?: SanityReference;
}

interface PdfAsset {
  originalFilename?: string;
  url?: string;
  mimeType?: string;
}

function referenceId(value: unknown): string | undefined {
  if (!value || typeof value !== "object" || !("_ref" in value)) {
    return undefined;
  }

  const reference = value as SanityReference;
  return typeof reference._ref === "string" ? reference._ref : undefined;
}

const concursoType = defineType({
  name: "concurso",
  title: "Concurso",
  type: "document",
  fields: [
    defineField({
      name: "nome",
      title: "Nome",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Endereço",
      type: "slug",
      description: "Trecho usado no endereço público do concurso.",
      options: { source: "nome", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "nome" },
  },
});

const cargoType = defineType({
  name: "cargo",
  title: "Cargo",
  type: "document",
  fields: [
    defineField({
      name: "nome",
      title: "Nome",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "identificador",
      title: "Identificador",
      type: "slug",
      description: "Identificador estável do cargo dentro do concurso.",
      options: { source: "nome", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "concurso",
      title: "Concurso",
      type: "reference",
      to: [{ type: "concurso" }],
      weak: false,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: "nome", subtitle: "concurso.nome" },
  },
});

const materialType = defineType({
  name: "material",
  title: "Material",
  type: "document",
  fields: [
    defineField({
      name: "titulo",
      title: "Título",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "descricao",
      title: "Descrição",
      type: "text",
      rows: 5,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "conteudoIncluido",
      title: "Conteúdo incluído",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (Rule) => Rule.required().min(1).unique(),
    }),
    defineField({
      name: "concurso",
      title: "Concurso",
      type: "reference",
      to: [{ type: "concurso" }],
      weak: false,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "cargos",
      title: "Cargos atendidos",
      type: "array",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "cargo" }],
          weak: false,
        }),
      ],
      validation: (Rule) =>
        Rule.required()
          .min(1)
          .unique()
          .custom(async (values, context) => {
            const concursoId = referenceId(context.document?.concurso);
            const cargoIds = (values ?? [])
              .map(referenceId)
              .filter((id): id is string => Boolean(id));

            if (!concursoId || cargoIds.length === 0) {
              return true;
            }

            const client = context
              .getClient({ apiVersion: "2026-03-25" })
              .withConfig({ perspective: "drafts" });
            const cargos = await client.fetch<
              { id: string; concursoId: string }[]
            >(
              '*[_type == "cargo" && _id in $cargoIds]{"id": _id, "concursoId": concurso._ref}',
              { cargoIds },
            );
            const errors = validateMaterialCargoRelations(
              concursoId,
              cargoIds,
              cargos,
            );

            return errors.length === 0
              ? true
              : "Todos os cargos devem existir e pertencer ao concurso selecionado.";
          }),
    }),
    defineField({
      name: "amostraPublica",
      title: "Amostra pública em PDF",
      type: "file",
      description:
        "Envie somente uma amostra pública. O PDF pago nunca deve ser armazenado neste cadastro.",
      options: { accept: "application/pdf" },
      validation: (Rule) =>
        Rule.required()
          .assetRequired()
          .custom(async (value, context) => {
            const assetId = referenceId(
              (value as SanityFile | undefined)?.asset,
            );

            if (!assetId) {
              return true;
            }

            const client = context.getClient({ apiVersion: "2026-03-25" });
            const asset = await client.fetch<PdfAsset | null>(
              "*[_id == $assetId][0]{originalFilename, url, mimeType}",
              { assetId },
            );

            if (
              !asset?.originalFilename ||
              !asset.url ||
              asset.mimeType !== "application/pdf" ||
              !isPublicPdfSample({
                nomeArquivo: asset.originalFilename,
                url: asset.url,
              })
            ) {
              return "A amostra pública deve ser um arquivo PDF servido por HTTPS.";
            }

            return true;
          }),
    }),
  ],
  preview: {
    select: { title: "titulo", subtitle: "concurso.nome" },
  },
});

export const schemaTypes = [concursoType, cargoType, materialType, offerType];
