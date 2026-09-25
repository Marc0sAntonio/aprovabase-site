import { expect, test } from "@playwright/test";

test("distingue endereço inexistente de oferta arquivada e oferece retorno útil", async ({
  page,
}) => {
  const missingResponse = await page.goto("/endereco-inexistente/");

  expect(missingResponse?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { level: 1, name: "Página não encontrada" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Voltar ao catálogo" }),
  ).toHaveAttribute("href", "/concursos/");

  const archivedResponse = await page.goto("/ofertas/lingua-portuguesa/");
  expect(archivedResponse?.status()).toBe(200);
  await expect(page.getByText("Oferta indisponível")).toBeVisible();
});
