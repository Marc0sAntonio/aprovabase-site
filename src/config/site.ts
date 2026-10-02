const configuredContactEmail = import.meta.env.PUBLIC_CONTACT_EMAIL?.trim();

export const siteConfig = {
  name: "AprovaBase",
  description:
    "Materiais digitais organizados para ajudar candidatos a estudar para concursos públicos.",
  contactEmail: configuredContactEmail || "marcos.agb.brito@gmail.com",
  responseTime: "Respondemos em até cinco dias úteis.",
} as const;

export function requireConfiguredContact(): string {
  if (!siteConfig.contactEmail) {
    throw new Error(
      "Defina PUBLIC_CONTACT_EMAIL com o e-mail real de atendimento antes de publicar o site.",
    );
  }

  return siteConfig.contactEmail;
}
