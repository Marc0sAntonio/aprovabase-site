export interface Concurso {
  id: string;
  nome: string;
  slug: string;
}

export interface Cargo {
  id: string;
  nome: string;
  identificador: string;
  concursoId: string;
}

export interface AmostraPublica {
  nomeArquivo: string;
  url: string;
}

export interface Material {
  id: string;
  titulo: string;
  descricao: string;
  conteudoIncluido: string[];
  amostraPublica?: AmostraPublica;
  concursoId: string;
  cargoIds: string[];
}

export type DisponibilidadeOferta = "publicada" | "arquivada";

interface OfertaBase {
  id: string;
  titulo: string;
  slug: string;
  resumo: string;
  descricao: string;
  precoCentavos: number;
  precoAnteriorCentavos?: number;
  urlHotmart: string;
  disponibilidade: DisponibilidadeOferta;
  concursoId: string;
  cargoIds: string[];
}

interface PublicacaoBase {
  primeiraPublicacaoEm: string;
  slugInicial: string;
}

export interface OfertaIndividual extends OfertaBase {
  tipo: "individual";
  materialId: string;
  metadadosPublicacao: PublicacaoBase & {
    materialIdInicial: string;
  };
}

export interface OfertaPacote extends OfertaBase {
  tipo: "pacote";
  materialIds: string[];
  metadadosPublicacao: PublicacaoBase & {
    materialIdsIniciais: string[];
  };
}

export type Oferta = OfertaIndividual | OfertaPacote;
