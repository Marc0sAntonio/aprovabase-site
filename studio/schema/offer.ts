import { defineArrayMember, defineField, defineType } from "sanity";

import {
  validateOfferForPublication,
  type SanityOfferDocument,
} from "../validation/offer";

export const offerType = defineType({
  name: "oferta",
  title: "Oferta",
  type: "document",
  initialValue: {
    tipo: "individual",
    disponibilidade: "publicada",
  },
  fields: [
    defineField({
      name: "tipo",
      title: "Tipo de oferta",
      type: "string",
      options: {
        layout: "radio",
        list: [
          { title: "Material individual", value: "individual" },
          { title: "Pacote", value: "pacote" },
        ],
      },
    }),
    defineField({
      name: "titulo",
      title: "Título",
      type: "string",
    }),
    defineField({
      name: "slug",
      title: "Endereço",
      type: "slug",
      description: "Trecho usado no endereço público da oferta.",
      options: { source: "titulo", maxLength: 96 },
    }),
    defineField({
      name: "resumo",
      title: "Resumo",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "descricao",
      title: "Descrição",
      type: "text",
      rows: 7,
    }),
    defineField({
      name: "precoCentavos",
      title: "Preço em centavos (BRL)",
      type: "number",
      description: "Exemplo: informe 2990 para R$ 29,90.",
    }),
    defineField({
      name: "urlHotmart",
      title: "Link de compra na Hotmart",
      type: "url",
    }),
    defineField({
      name: "precoAnteriorCentavos",
      title: "Preço de comparação em centavos (opcional)",
      type: "number",
      description:
        "Opcional. Em pacotes, informe a soma dos preços dos materiais comprados separadamente. Em ofertas individuais, informe um preço anterior real. Deve ser maior que o atual. Exemplo: 1990 para R$ 19,90. Deixe vazio para não mostrar comparação.",
    }),
    defineField({
      name: "disponibilidade",
      title: "Disponibilidade",
      type: "string",
      options: {
        layout: "radio",
        list: [
          { title: "Publicada", value: "publicada" },
          { title: "Arquivada", value: "arquivada" },
        ],
      },
    }),
    defineField({
      name: "concurso",
      title: "Concurso",
      type: "reference",
      to: [{ type: "concurso" }],
      weak: false,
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
    }),
    defineField({
      name: "material",
      title: "Material",
      type: "reference",
      to: [{ type: "material" }],
      weak: false,
      hidden: ({ parent }) => parent?.tipo !== "individual",
    }),
    defineField({
      name: "materiais",
      title: "Materiais do pacote",
      type: "array",
      description: "A ordem definida aqui será usada na página do pacote.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "material" }],
          weak: false,
        }),
      ],
      hidden: ({ parent }) => parent?.tipo !== "pacote",
    }),
    defineField({
      name: "metadadosPublicacao",
      title: "Metadados da publicação",
      type: "object",
      hidden: true,
      readOnly: true,
      fields: [
        defineField({
          name: "primeiraPublicacaoEm",
          title: "Primeira publicação",
          type: "datetime",
        }),
        defineField({
          name: "slugInicial",
          title: "Endereço inicial",
          type: "string",
        }),
        defineField({
          name: "materialIdInicial",
          title: "Material inicial",
          type: "string",
        }),
        defineField({
          name: "materialIdsIniciais",
          title: "Composição inicial",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
        }),
      ],
    }),
  ],
  validation: (Rule) =>
    Rule.custom(async (document, context) => {
      const errors = await validateOfferForPublication(
        document as SanityOfferDocument,
        context,
      );

      return errors.length === 0 ? true : errors.join("\n");
    }),
  preview: {
    select: {
      title: "titulo",
      subtitle: "concurso.nome",
    },
  },
});
