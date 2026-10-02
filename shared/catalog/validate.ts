import type {
  AmostraPublica,
  Cargo,
  Concurso,
  Material,
  Oferta,
} from "./types";

export interface Catalogo {
  concursos: Concurso[];
  cargos: Cargo[];
  materiais: Material[];
  ofertas: Oferta[];
}

const hasDuplicates = (values: string[]) =>
  new Set(values).size !== values.length;

function isHttpsUrl(value: string): URL | undefined {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}

function isHotmartUrl(value: string): boolean {
  const url = isHttpsUrl(value);
  if (!url) return false;

  return ["hotmart.com", "hotm.art"].some(
    (domain) => url.hostname === domain || url.hostname.endsWith(`.${domain}`),
  );
}

export function isPublicPdfSample(amostra: AmostraPublica): boolean {
  const { nomeArquivo, url: value } = amostra;
  const url = isHttpsUrl(value);

  return Boolean(
    url &&
    nomeArquivo.toLowerCase().endsWith(".pdf") &&
    url.pathname.toLowerCase().endsWith(".pdf"),
  );
}

export interface CargoRelacionado {
  id: string;
  concursoId: string;
}

export function validateMaterialCargoRelations(
  concursoId: string,
  cargoIds: string[],
  cargos: CargoRelacionado[],
): string[] {
  const cargosById = new Map(cargos.map((cargo) => [cargo.id, cargo]));

  return cargoIds.flatMap((cargoId, cargoIndex) => {
    const cargo = cargosById.get(cargoId);

    if (!cargo) {
      return [`cargoIds[${cargoIndex}]: cargo não encontrado`];
    }

    if (cargo.concursoId !== concursoId) {
      return [`cargoIds[${cargoIndex}]: cargo pertence a outro concurso`];
    }

    return [];
  });
}

function sameSequence(current: string[], initial: string[]): boolean {
  return (
    current.length === initial.length &&
    current.every((value, index) => value === initial[index])
  );
}

export function validateCatalog(catalogo: Catalogo): string[] {
  const errors: string[] = [];
  const concursos = new Map(catalogo.concursos.map((item) => [item.id, item]));
  const cargos = new Map(catalogo.cargos.map((item) => [item.id, item]));
  const materiais = new Map(catalogo.materiais.map((item) => [item.id, item]));

  catalogo.materiais.forEach((material, materialIndex) => {
    const path = `materiais[${materialIndex}]`;

    if (!concursos.has(material.concursoId)) {
      errors.push(`${path}.concursoId: concurso não encontrado`);
    }

    if (hasDuplicates(material.cargoIds)) {
      errors.push(`${path}.cargoIds: contém cargos duplicados`);
    }

    errors.push(
      ...validateMaterialCargoRelations(
        material.concursoId,
        material.cargoIds,
        catalogo.cargos,
      ).map((error) => `${path}.${error}`),
    );

    if (
      material.amostraPublica &&
      !isPublicPdfSample(material.amostraPublica)
    ) {
      errors.push(`${path}.amostraPublica: deve ser um PDF público por HTTPS`);
    }
  });

  catalogo.ofertas.forEach((oferta, ofertaIndex) => {
    const path = `ofertas[${ofertaIndex}]`;

    for (const [field, value] of [
      ["titulo", oferta.titulo],
      ["slug", oferta.slug],
      ["resumo", oferta.resumo],
      ["descricao", oferta.descricao],
      ["urlHotmart", oferta.urlHotmart],
    ] as const) {
      if (!value.trim()) {
        errors.push(`${path}.${field}: campo obrigatório para publicação`);
      }
    }

    if (!concursos.has(oferta.concursoId)) {
      errors.push(`${path}.concursoId: concurso não encontrado`);
    }

    if (hasDuplicates(oferta.cargoIds)) {
      errors.push(`${path}.cargoIds: contém cargos duplicados`);
    }

    oferta.cargoIds.forEach((cargoId, cargoIndex) => {
      const cargo = cargos.get(cargoId);
      if (!cargo) {
        errors.push(`${path}.cargoIds[${cargoIndex}]: cargo não encontrado`);
      } else if (cargo.concursoId !== oferta.concursoId) {
        errors.push(
          `${path}.cargoIds[${cargoIndex}]: cargo pertence a outro concurso`,
        );
      }
    });

    if (!Number.isInteger(oferta.precoCentavos) || oferta.precoCentavos <= 0) {
      errors.push(`${path}.precoCentavos: deve ser um inteiro positivo`);
    }

    if (
      oferta.precoAnteriorCentavos !== undefined &&
      (!Number.isInteger(oferta.precoAnteriorCentavos) ||
        oferta.precoAnteriorCentavos <= oferta.precoCentavos)
    ) {
      errors.push(
        `${path}.precoAnteriorCentavos: deve ser um inteiro maior que o preço atual`,
      );
    }

    if (oferta.urlHotmart && !isHotmartUrl(oferta.urlHotmart)) {
      errors.push(`${path}.urlHotmart: deve ser uma URL HTTPS da Hotmart`);
    }

    if (oferta.slug !== oferta.metadadosPublicacao.slugInicial) {
      errors.push(`${path}.slug: endereço difere da publicação inicial`);
    }

    const materialIds =
      oferta.tipo === "individual" ? [oferta.materialId] : oferta.materialIds;

    if (oferta.tipo === "individual") {
      if (oferta.materialId !== oferta.metadadosPublicacao.materialIdInicial) {
        errors.push(
          `${path}.materialId: material difere da publicação inicial`,
        );
      }
    } else {
      if (oferta.materialIds.length === 0) {
        errors.push(
          `${path}.materialIds: pacote deve conter pelo menos um material`,
        );
      }
      if (hasDuplicates(oferta.materialIds)) {
        errors.push(`${path}.materialIds: contém materiais duplicados`);
      }
      if (
        !sameSequence(
          oferta.materialIds,
          oferta.metadadosPublicacao.materialIdsIniciais,
        )
      ) {
        errors.push(
          `${path}.materialIds: composição difere da publicação inicial`,
        );
      }
    }

    materialIds.forEach((materialId, materialIndex) => {
      const material = materiais.get(materialId);
      const field =
        oferta.tipo === "individual"
          ? "materialId"
          : `materialIds[${materialIndex}]`;

      if (!material) {
        errors.push(`${path}.${field}: material não encontrado`);
        return;
      }

      if (material.concursoId !== oferta.concursoId) {
        errors.push(`${path}.${field}: material pertence a outro concurso`);
      }

      oferta.cargoIds.forEach((cargoId) => {
        if (cargos.has(cargoId) && !material.cargoIds.includes(cargoId)) {
          errors.push(
            `${path}.${field}: material não atende a todos os cargos`,
          );
        }
      });
    });
  });

  return errors;
}
